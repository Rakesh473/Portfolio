import { RotateCcw } from "lucide-react";
import { chipDefaults, defaultPlacement, neutral, type Placement, type Chip } from "@/config/chip";

const transforms = {
  size: ["Size",50,150], x: ["Horizontal position",-30,30], y: ["Vertical position",-30,30],
  rotation: ["Rotation",-180,180], pitch: ["Pitch",-15,45], yaw: ["Yaw",-30,30],
} as const;

const palette = { face:"Chip surface", metal:"Trim and pins", lettering:"Lettering", board:"Circuit board", trace:"Circuit traces", glow:"Signal glow" };
const ranges = { brightness:"Glow intensity", speed:"Animation speed", tilt:"Pointer and scroll tilt", lift:"Lid lift" };
const switches = { motion:"Enable animations", pulses:"Signal pulses", continuous:"Keep pulses moving while idle" };

export function ChipControls({ chip = chipDefaults, initials, update, width, setWidth, placement = defaultPlacement, position }: {
  width: number; setWidth: (n: number) => void; placement?: typeof defaultPlacement; position: (value: typeof defaultPlacement) => void;
  chip?: Chip; initials: string; update: (v?: Chip) => void;
}) {
  const device = width === 390 ? "mobile" : "desktop";
  const current = placement[device];
  return <>
    <p className="muted">Open Live preview and move your pointer over the chip to test the animation. Reduced motion uses a static view.</p>
    <div className="edit-card appearance-controls">
      <h2>Size and position</h2>
      <div className="preview-tools" role="group" aria-label="Chip device">
        <button aria-pressed={device === "desktop"} onClick={() => setWidth(1440)}>Desktop</button>
        <button aria-pressed={device === "mobile"} onClick={() => setWidth(390)}>Mobile</button>
      </div>
      <p className="muted text-sm">Editing {device} only. Positive offsets move the chip right and down. Angles are relative to the original pose.</p>
      {(Object.keys(transforms) as (keyof Placement)[]).map(key => {
        const [label,min,max] = transforms[key];
        return <label key={key}><span className="float-right accent">{current[key]}{["x","y","size"].includes(key) ? "%" : "°"}</span>{label}
          <input type="range" min={min} max={max} aria-label={label} value={current[key]}
            onChange={e => position({ ...placement, [device]: { ...current, [key]: e.target.valueAsNumber } })}/>
        </label>;
      })}
      <button className="button secondary" onClick={() => position({ ...placement, [device]: neutral })}>
        <RotateCcw size={16}/>Reset {device} placement
      </button>
    </div>
    <div className="edit-card appearance-controls">
      <h2>Chip text</h2>
      <label>Main text <span className="hint">Blank uses logo initials</span>
        <input maxLength={12} placeholder={initials} value={chip.text} onChange={e => update({ ...chip, text:e.target.value })}/>
      </label>
      <label>Subtitle<input maxLength={32} value={chip.subtitle} onChange={e => update({ ...chip, subtitle:e.target.value })}/></label>
      <label>Corner marking<input maxLength={24} value={chip.marking} onChange={e => update({ ...chip, marking:e.target.value })}/></label>
    </div>
    <div className="edit-card appearance-controls">
      <h2>Materials and lighting</h2>
      {(Object.keys(palette) as (keyof typeof palette)[]).map(key =>
        <label key={key} className="color-row"><span>{palette[key]}</span><code>{chip[key]}</code>
          <input type="color" aria-label={palette[key]} value={chip[key]} onChange={e => update({ ...chip, [key]:e.target.value })}/>
        </label>)}
      <Slider field="brightness" chip={chip} update={update}/>
    </div>
    <div className="edit-card appearance-controls">
      <h2>Motion</h2>
      {(Object.keys(switches) as (keyof typeof switches)[]).map(key =>
        <div className="layout-row" key={key}><label>
          <input type="checkbox" checked={chip[key]} disabled={key !== "motion" && (!chip.motion || (key === "continuous" && !chip.pulses))}
            onChange={e => update({ ...chip, [key]:e.target.checked })}/>{switches[key]}
        </label></div>)}
      {(["speed","tilt","lift"] as const).map(key => <Slider key={key} field={key} chip={chip} update={update}/>)}
    </div>
    <button className="button secondary add-item" onClick={() => update()}><RotateCcw size={16}/>Reset text, colors and motion</button>
  </>;
}

function Slider({ field, chip, update }: { field: keyof typeof ranges; chip: Chip; update: (v: Chip) => void }) {
  return <label><span className="float-right accent">{chip[field]}%</span>{ranges[field]}
    <input type="range" aria-label={ranges[field]} min={field === "speed" ? 25 : 0} max={field === "lift" ? 125 : 200}
      disabled={field !== "brightness" && !chip.motion} step={5} value={chip[field]}
      onChange={e => update({ ...chip, [field]:e.target.valueAsNumber })}/>
  </label>;
}
