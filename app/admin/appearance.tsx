import { colors, fonts, luminance, original, scales } from "@/config/appearance";
import type { Site } from "@/types/site";
import { RotateCcw } from "lucide-react";

type Mode = "light" | "dark";

export function Appearance({ value = original, update, mode, setMode }: {
  value: Site["appearance"]; update: (v: Site["appearance"]) => void;
  mode: Mode; setMode: (m: Mode) => void;
}) {
  const palette = value[mode];
  const lowContrast = (["ink","soft","accent"] as const).filter(key =>
    [palette.paper, palette.tint, palette.panel].some(bg => {
      const a = luminance(palette[key]), b = luminance(bg);
      return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05) < 4.5;
    }));
  return <>
    <p className="muted">Open Live preview to check changes before saving. Colors apply to the selected theme. Typography applies to both.</p>
    <div className="edit-card appearance-controls">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2>Colors</h2>
        <div className="preview-tools">{(["dark","light"] as const).map(m =>
          <button key={m} aria-pressed={m === mode} onClick={() => setMode(m)}>{m === "dark" ? "Dark" : "Light"}</button>)}</div>
      </div>
      {(Object.keys(colors) as (keyof typeof colors)[]).map(key =>
        <label className="color-row" key={key}>
          <span>{colors[key]}</span><code>{palette[key]}</code>
          <input type="color" aria-label={colors[key]} value={palette[key]}
            onChange={e => update({ ...value, [mode]: { ...palette, [key]: e.target.value } })}/>
        </label>)}
      {!!lowContrast.length && <p className="text-sm accent" role="status">Check contrast on backgrounds for {lowContrast.map(k => colors[k]).join(", ")}.</p>}
    </div>
    <div className="edit-card appearance-controls">
      <h2>Fonts</h2>
      {(["headingFont", "bodyFont", "labelFont"] as const).map(key =>
        <label key={key}>{{ headingFont:"Display headings", bodyFont:"Body and navigation", labelFont:"Labels and badges" }[key]}
          <select className="entry-style" value={value[key]} style={{ fontFamily: fonts[value[key]] }}
            onChange={e => update({ ...value, [key]: e.target.value })}>
            {Object.keys(fonts).map(font => <option key={font}>{font}</option>)}
          </select>
        </label>)}
    </div>
    <div className="edit-card appearance-controls">
      <h2>Text sizes</h2>
      {(Object.keys(scales) as (keyof typeof scales)[]).map(key =>
        <label key={key}><span className="float-right accent">{value[key]}%</span>{scales[key]}
          <input type="range" aria-label={scales[key]} min={key === "bodySize" ? 90 : 75} max={125} step={5} value={value[key]}
            onChange={e => update({ ...value, [key]: e.target.valueAsNumber })}/>
        </label>)}
    </div>
    <button className="button secondary add-item" onClick={() => update(undefined)}><RotateCcw size={16}/>Restore original appearance</button>
  </>;
}
