import { mediaPaths } from "@/lib/portfolio-media";
import "server-only";
import { remote, redis } from "./remote";
import { cache } from "react";
import { connection } from "next/server";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { site } from "@/config/site";
import { siteSchema } from "@/lib/validations/site";
import type { Site } from "@/types/site";

export const contentPath = path.resolve("content", "site.json");
export const mediaDir = path.resolve("content", "media");

export async function snapshot() {
  const raw = remote ? await redis("GET", "portfolio:site") : null;
  return { raw, data: raw ? siteSchema.parse(JSON.parse(String(raw))) : bundled() };
}

export async function readSite() {
  return (await snapshot()).data;
}

function bundled(): Site {
  return siteSchema.parse(existsSync(contentPath) ? JSON.parse(readFileSync(contentPath, "utf8")) : site);
}

export const getSite = cache(async () => {
  await connection();
  return readSite();
});

export function revision(data: Site) {
  return createHash("sha256").update(JSON.stringify(data)).digest("hex");
}

export function attachments(data: Site) {
  return mediaPaths(data).map(file => file.slice(7));
}
