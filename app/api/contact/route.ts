import { createHash } from "node:crypto";
import { readSite } from "@/lib/server/content";
import { redis, remote } from "@/lib/server/remote";
import { sendContact } from "@/lib/server/mail";
import { contactSchema } from "@/lib/validations/contact";

let attempts: number[] = [];
async function limited(req: Request) {
  if (remote) {
    const ip = req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-forwarded-for") || "local";
    const key = "contact:" + createHash("sha256").update(ip.split(",")[0]).digest("hex");
    return Number(await redis("EVAL",
      "local n=redis.call('INCR',KEYS[1]) if n==1 then redis.call('EXPIRE',KEYS[1],600) end return n",
      "1", key)) > 5;
  }
  if (process.env.VERCEL) return true;
  attempts = attempts.filter(t => t > Date.now() - 600000);
  attempts.push(Date.now());
  return attempts.length > 5;
}

export async function POST(req: Request) {
  const fail = (status: number) => Response.json({ success: false }, { status });
  const size = Number(req.headers.get("content-length"));
  if (!size || size > 40000 || !req.headers.get("content-type")?.startsWith("application/json")) return fail(400);
  const result = contactSchema.safeParse(await req.json().catch(() => null));
  if (!result.success || result.data.website) return fail(400);
  const { GMAIL_APP_PASSWORD: password, GMAIL_USER: user } = process.env;
  if (!password?.trim() || !user || (process.env.VERCEL && !remote)) return fail(503);
  try {
    if (await limited(req)) return fail(429);
    const site = await readSite();
    if (!await sendContact(result.data, site.email, user, password)) return fail(502);
    return Response.json({ success: true });
  } catch {
    return fail(503);
  }
}
