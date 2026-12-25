import { commit, enabled, limited, owner, redis, remote } from "@/lib/server/remote";
import { cookies } from "next/headers";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { commitPortfolio } from "@/lib/server/github";
import type { Site } from "@/types/site";
import { attachments, contentPath, mediaDir, snapshot, revision } from "@/lib/server/content";
import { atomicWrite, cookieName, derive, lifetime, matches, privateDir, signedIn, starter, startSession } from "@/lib/server/owner";
import { siteSchema } from "@/lib/validations/site";

const error = (message: string, status = 400) => Response.json({ error: message }, { status });
const unauthorized = () => error("Please sign in again.", 401);
let attempts: number[] = [];
let busy = false;

function validFile(name: string, bytes: Buffer) {
  switch (path.extname(name)) {
    case ".pdf": return bytes.subarray(0, 5).toString() === "%PDF-";
    case ".png": return bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
    case ".jpg": return bytes.subarray(0, 3).toString("hex") === "ffd8ff";
    case ".webp": return bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP";
    default: return false;
  }
}

async function saved(site: Site) {
  const version = revision(site);
  const token = process.env.PORTFOLIO_GITHUB_TOKEN?.trim();
  if (!token) return Response.json({ site, revision: version, sync: "disabled" });
  try {
    await commitPortfolio(site, token, async name => {
      const encoded = remote && await redis("GET", "portfolio:media:" + name);
      return encoded ? Buffer.from(String(encoded), "base64") : readFile(path.join(mediaDir, name));
    }, async () => revision((await snapshot()).data) === version);
    return Response.json({ site, revision: version, sync: "complete" });
  } catch {
    return Response.json({ site, revision: version, sync: "failed" });
  }
}

async function save(form: FormData, original: string) {
  const raw = String(form.get("site"));
  if (raw.length > 300000) return error("The portfolio text is too long.");
  const result = siteSchema.safeParse(JSON.parse(raw));
  if (!result.success) {
    const issue = result.error.issues[0];
    const field = issue.path.map(x => typeof x === "number" ? "#" + (x + 1) : x).join(" · ");
    return error(field + " — " + issue.message);
  }
  const data = result.data;
  const { data: current, raw: prior } = await snapshot();
  if (form.get("revision") !== revision(current)) {
    return error("Another tab saved changes. Copy your edits and reload before saving.", 409);
  }
  const previous = attachments(current);
  const uploads = new Map<string, Buffer>();
  for (const name of new Set(attachments(data))) {
    if (previous.includes(name)) continue;
    const file = form.get(name);
    if (!(file instanceof File) || file.size > 4 * 1024 ** 2) return error("Choose a file up to 4 MB.");
    const bytes = Buffer.from(await file.arrayBuffer());
    if (!validFile(name, bytes)) return error("The file contents do not match its extension.");
    uploads.set(name, bytes);
  }
  if (remote) {
    for (const [name, bytes] of uploads) {
      if (!await redis("SET", "portfolio:media:" + name, bytes.toString("base64"), "NX")) return error("Choose the file again.", 409);
    }
    const ok = await redis("EVAL",
      "if redis.call('GET',KEYS[1]) ~= ARGV[1] or (redis.call('GET',KEYS[2]) or '') ~= ARGV[2] then return 0 end redis.call('SET',KEYS[2],ARGV[3]) return 1",
      "2", "portfolio:owner", "portfolio:site", original, String(prior ?? ""), JSON.stringify(data));
    if (!ok) return error("Session or content changed. Reload the editor.", 409);
    return saved(data);
  }
  if (uploads.size) mkdirSync(mediaDir, { recursive: true });
  for (const [name, bytes] of uploads) writeFileSync(path.join(mediaDir, name), bytes, { flag: "wx" });
  atomicWrite(path.join(privateDir, "previous.json"), JSON.stringify(current, null, 2));
  atomicWrite(contentPath, JSON.stringify(data, null, 2) + "\n");
  return saved(data);
}

export async function POST(req: Request, ctx: RouteContext<"/api/admin/[action]">) {
  const host = req.headers.get("host");
  const protocol = process.env.VERCEL ? "https:" : new URL(req.url).protocol;
  if (!enabled(host) || req.headers.get("origin") !== protocol + "//" + host ||
      req.headers.get("x-portfolio-editor") !== "1") return error("Access denied.", 403);

  const { action } = await ctx.params;
  const jar = await cookies();
  const account = await owner();
  const original = JSON.stringify(account);
  if (!account || (action !== "login" && !signedIn(account, jar.get(cookieName)?.value))) return unauthorized();
  if (busy) return error("Another request is in progress. Try again.", 429);
  const size = Number(req.headers.get("content-length"));
  if (!size || size > (action === "save" ? 4300000 : 8192)) return error("Invalid request size. Save smaller batches.", 413);

  busy = true;
  try {
    if (action === "logout") {
      delete account.session;
      if (!await commit(account, original)) return unauthorized();
      jar.delete(cookieName);
      return Response.json({ ok: true });
    }
    const form = await req.formData();
    if (action === "sync") {
      const current = (await snapshot()).data;
      if (form.get("revision") !== revision(current)) return error("Reload to sync the latest edits.", 409);
      return await saved(current);
    }
    if (action === "save") return await save(form, original);
    if (action !== "login" && action !== "password") return error("Unknown request.", 404);
    attempts = attempts.filter(t => t > Date.now() - 60_000);
    if (remote ? await limited() : attempts.length >= 5) return error("Too many attempts. Wait a minute and try again.", 429);
    attempts.push(Date.now());
    const password = String(form.get("password"));
    if (password.length > 256 || !await matches(account, password) ||
        (action === "login" && form.get("username") !== (account.username ?? "admin"))) {
      return error("Check your username and password.", 401);
    }
    const next = String(form.get("next") ?? "");
    if (action === "password" && (next.length < 12 || next.length > 256 || next !== form.get("repeat") || password === next)) {
      return error("Choose a different password with at least 12 characters and enter it twice.");
    }
    const updated = action === "password" ? { ...await derive(next), username: account.username, temporary: false } : account;
    const token = startSession(updated);
    if (!await commit(updated, original)) return unauthorized();
    jar.set(cookieName, token, { httpOnly: true, secure: protocol === "https:", sameSite: "strict", path: "/", maxAge: lifetime });
    attempts = [];
    if (action === "password" && !remote && existsSync(starter)) unlinkSync(starter);
    return Response.json({ ok: true });
  } catch (err) {
    if (err instanceof SyntaxError || err instanceof TypeError) return error("Invalid form data.");
    return error("Storage unavailable. Check the connection and try again.", 500);
  } finally {
    busy = false;
  }
}
