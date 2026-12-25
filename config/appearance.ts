export const fonts = {
  Geist: "var(--font-geist-sans), sans-serif",
  Georgia: "Georgia, 'Times New Roman', serif",
  Arial: "Arial, sans-serif",
  Verdana: "Verdana, sans-serif",
  "Trebuchet MS": "'Trebuchet MS', sans-serif",
  "Times New Roman": "'Times New Roman', serif",
  "Geist Mono": "var(--font-geist-mono), monospace",
};

export const colors = {
  accent: "Accent", paper: "Background", tint: "Alternate background", panel: "Cards",
  ink: "Main text", soft: "Secondary text", btn: "Primary button",
};

export const scales = {
  heroSize: "Hero name", titleSize: "Section headings", cardSize: "Card headings", bodySize: "Body text",
};

export const original = {
  dark: { paper:"#0c0c0d", tint:"#111112", panel:"#161617", ink:"#f7f4ed", soft:"#b5b4b2", accent:"#e9bd82", btn:"#edc58c" },
  light: { paper:"#faf7f1", tint:"#f2eee6", panel:"#fffdf9", ink:"#211b17", soft:"#5e5851", accent:"#855116", btn:"#f0c587" },
  headingFont: "Georgia", bodyFont: "Geist", labelFont: "Geist Mono",
  heroSize:100, titleSize:100, cardSize:100, bodySize:100,
} as const;

export function luminance(hex: string) {
  const values = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255)
    .map(c => c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4);
  return values[0]*0.2126 + values[1]*0.7152 + values[2]*0.0722;
}
