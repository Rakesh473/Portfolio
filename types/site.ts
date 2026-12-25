import type { z } from "zod";
import type { siteSchema } from "@/lib/validations/site";

export type Site = z.infer<typeof siteSchema>;
export type Project = Site["projects"][number];
