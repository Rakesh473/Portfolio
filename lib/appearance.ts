import type { CSSProperties } from "react";
import { fonts, luminance, original } from "@/config/appearance";
import type { Site } from "@/types/site";

export function appearanceStyle(theme: Site["appearance"] = original): CSSProperties {
  const vars: Record<string, string> = {
    "--serif": fonts[theme.headingFont], "--body-font": fonts[theme.bodyFont], "--mono": fonts[theme.labelFont],
    "--hero-scale": String(theme.heroSize/100), "--title-scale": String(theme.titleSize/100),
    "--card-scale": String(theme.cardSize/100), "--body-scale": String(theme.bodySize/100),
  };
  for (const mode of ["dark","light"] as const) {
    for (const [key, color] of Object.entries(theme[mode])) vars["--"+mode+"-"+key] = color;
    vars["--"+mode+"-button-text"] = luminance(theme[mode].btn) > 0.179 ? "#000000" : "#ffffff";
  }
  return vars as CSSProperties;
}
