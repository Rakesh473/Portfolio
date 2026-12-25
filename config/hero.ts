import type { Site } from "@/types/site";
import type { CSSProperties } from "react";

export const heroParts = {
  availability: "Availability", name: "Name", headline: "Headline", intro: "Introduction",
  projects: "Projects button", contact: "Contact button",
};
export type HeroPart = keyof typeof heroParts;
export type HeroSettings = NonNullable<Site["heroSettings"]>;
export const heroDefault = { size: 100, x: 0, y: 0 };

export function heroStyle(settings: Site["heroSettings"], part: HeroPart) {
  if (!settings) return;
  const vars: Record<string, string> = {};
  for (const device of ["desktop","mobile"] as const) {
    const value = settings[device][part] ?? heroDefault;
    vars["--" + device + "-type"] = String(value.size / 100);
    vars["--" + device + "-x"] = value.x + "px";
    vars["--" + device + "-y"] = value.y + "px";
  }
  return vars as CSSProperties;
}
