import type { Site } from "@/types/site";
export const navigation = {
  about: "About", education: "Education", skills: "Tech Stack", projects: "Projects",
  experience: "Internships", achievements: "Achievements", certifications: "Certifications", contact: "Contact",
};
export type Section = keyof typeof navigation;
export const sectionKeys = Object.keys(navigation) as Section[];

export const layoutKeys = ["hero", ...sectionKeys] as const;
export type Block = typeof layoutKeys[number];
export function builtIn(key: string): key is Block {
  return layoutKeys.some(item => item === key);
}
export function customSection(site: Site, key: string) {
  const row = site.layout?.find(item => item.key === key);
  return row && "name" in row ? row : undefined;
}
export function blockName(site: Site, key: string) {
  if (!builtIn(key)) return customSection(site, key)?.name || "New section";
  return key === "hero" ? "Hero" : site.navigation?.[key] ?? navigation[key];
}
export function layoutFor(site: Site): NonNullable<Site["layout"]> {
  return site.layout ?? layoutKeys.map(key => ({ key, visible: true }));
}
export function hasContent(site: Site, key: string) {
  if (!builtIn(key)) {
    const row = customSection(site, key);
    return Boolean(row?.content.trim() || row?.entries?.length);
  }
  return key === "hero" || key === "about" || key === "contact" || site[key].length > 0;
}
export function visibleSections(site: Site) {
  return layoutFor(site).filter(row => row.visible && hasContent(site, row.key)).map(row => row.key);
}

export function sectionStyle(site: Site, key: Block) {
  return site.layout?.find(row => row.key === key)?.style ?? "original";
}
