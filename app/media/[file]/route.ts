import { remote, redis } from "@/lib/server/remote";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { attachments, mediaDir, readSite } from "@/lib/server/content";
import { mediaName } from "@/lib/validations/site";

const types: Record<string, string> = {
  pdf: "application/pdf", jpg: "image/jpeg", png: "image/png", webp: "image/webp",
};

export async function GET(_: Request, ctx: RouteContext<"/media/[file]">) {
  const { file } = await ctx.params;
  if (!mediaName.test(file) || !attachments(await readSite()).includes(file)) {
    return new Response(null, { status: 404 });
  }
  const extension = path.extname(file).slice(1);
  const stored = remote ? await redis("GET", "portfolio:media:" + file) : null;
  const bytes = stored ? Buffer.from(String(stored), "base64") : await readFile(path.join(mediaDir, file));
  return new Response(new Uint8Array(bytes), { headers: {
    "Content-Type": types[extension],
    "Content-Disposition": extension === "pdf" ? 'attachment; filename="resume.pdf"' : "inline",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=300",
  } });
}
