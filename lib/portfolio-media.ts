import type { Site } from "@/types/site";

export function mediaPaths(data: Site) {
  return [...data.projects.map(p => p.image), ...data.resumes.map(r => r.href),
    ...data.certifications.map(c => c.image),
    ...(data.layout ?? []).flatMap(row => "content" in row ? row.entries?.map(e => e.image) ?? [] : [])
  ].filter((file): file is string => !!file?.startsWith("/media/"));
}
