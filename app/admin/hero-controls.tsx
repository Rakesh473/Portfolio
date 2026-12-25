import { RotateCcw } from "lucide-react";
import { heroParts, heroDefault, type HeroSettings, type HeroPart } from "@/config/hero";

export function HeroControls({ settings = { desktop: {}, mobile: {} }, update, width, setWidth }: {
  settings?: HeroSettings; update: (settings?: HeroSettings) => void;
  width: number; setWidth: (width: number) => void;
}) {
  const device = width === 390 ? "mobile" : "desktop";
  const values = settings[device];
  function change(key: HeroPart, next?: typeof heroDefault) {
    const group = { ...values };
    if (next) group[key] = next;
    else delete group[key];
    apply(group);
  }
  function apply(group: HeroSettings["desktop"]) {
    const next = { ...settings, [device]: group };
    update(Object.keys(next.desktop).length || Object.keys(next.mobile).length ? next : undefined);
  }
  const limit = device === "mobile" ? 24 : 80;
  return <>
    <div className="edit-card appearance-controls">
      <div className="preview-tools" role="group" aria-label="Hero device">
        <button aria-pressed={device === "desktop"} onClick={() => setWidth(1440)}>Desktop</button>
        <button aria-pressed={device === "mobile"} onClick={() => setWidth(390)}>Mobile</button>
      </div>
      <p className="muted text-sm">Editing {device} only. Sizes scale from your current theme. Positive offsets move an item right or down. Check Live preview for overlap before saving.</p>
      <button className="button secondary" onClick={() => apply({})}><RotateCcw size={16}/>Reset {device} hero</button>
    </div>
    {(Object.keys(heroParts) as HeroPart[]).map(key => {
      const current = values[key] ?? heroDefault;
      const label = heroParts[key];
      return <div className="edit-card appearance-controls" key={key}>
        <div className="flex items-center justify-between gap-3">
          <h2>{label}</h2>
          <button className="accent text-sm" aria-label={"Reset " + label} onClick={() => change(key)}>Reset</button>
        </div>
        {(["size","x","y"] as const).map(field => {
          const title = { size:"Font size", x:"Horizontal position", y:"Vertical position" }[field];
          const size = field === "size";
          return <label key={field}><span className="accent float-right">{current[field]}{size ? "%" : " px"}</span>{title}
            <input type="range" aria-label={label + " " + title.toLowerCase()} min={size ? 75 : -limit}
              max={size ? 150 : limit} step={size ? 5 : 1} value={current[field]}
              onChange={e => change(key, { ...current, [field]:e.target.valueAsNumber })}/>
          </label>;
        })}
      </div>;
    })}
  </>;
}
