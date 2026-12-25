import { levels, skillParts } from "@/lib/skills";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { useRef } from "react";

export function Field({ label, value, update, rows, hint }: {
  label: string; value: string; update: (value: string) => void; rows?: number; hint?: string;
}) {
  return <label className={rows ? "wide" : ""}>
    {label}
    {hint && <span className="hint">{hint}</span>}
    {rows ? <textarea rows={rows} value={value} onChange={e => update(e.target.value)} /> :
      <input value={value} onChange={e => update(e.target.value)} />}
  </label>;
}

export function Lines({ label, value, update, rows = 4 }: {
  label: string; value: string[]; update: (value: string[]) => void; rows?: number;
}) {
  return <Field label={label} hint="One per line" rows={rows} value={value.join("\n")} update={v => update(v.split("\n"))}/>;
}

export type Files = Map<string, File>;

function Attachment({ value, pdf, files, update, label }: {
  label: string; value: string; pdf: boolean; files: Files; update: (s: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const pending = files.get(value);
  const formats = pdf ? [".pdf"] : [".png", ".jpg", ".jpeg", ".webp"];
  return <div className="wide attachment">
    <div>
      <p>{pdf ? "Résumé PDF" : label}</p>
      <div className="muted text-sm">{pending ? pending.name + " · Ready to save" :
        value ? <a className="underline" href={value} target="_blank" rel="noopener noreferrer">View current file</a> : pdf ? "Select a PDF to continue" : "Optional · JPG, PNG or WebP"}</div>
    </div>
    <input hidden ref={input} type="file" accept={formats.join(",")} onChange={e => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
      if (!formats.includes(ext) || file.size > 4 * 1024 ** 2) {
        window.alert("Choose a file up to 4 MB (" + formats.join(", ") + ").");
        return;
      }
      const path = "/media/" + crypto.randomUUID() + (ext === ".jpeg" ? ".jpg" : ext);
      files.set(path, file);
      update(path);
    }}/>
    {value && !pdf && label !== "Cover" && <button type="button" className="accent text-sm" onClick={() => update("")}>Remove image</button>}
    <button type="button" className="button secondary" onClick={() => input.current?.click()}>
      <Upload size={15}/>{pdf ? "Choose PDF" : "Choose image"}
    </button>
  </div>;
}

type Entry = Record<string, string | string[] | undefined>;
export function List<T extends Entry>({ data, update, item, blank, labels, files, max = 60 }: {
  data: T[]; update: (items: T[]) => void; item: string; blank: T; labels: Record<keyof T, string>; files: Files; max?: number;
}) {
  function move(index: number, by: number) {
    const next = [...data];
    next.splice(index + by, 0, ...next.splice(index, 1));
    update(next);
  }
  return <>
    {data.map((entry, i) => <section className="edit-card" key={i}>
      <div className="row-tools">
        <h3>{item} {i + 1}</h3>
        <button disabled={!i} aria-label={"Move " + item + " " + (i + 1) + " up"} onClick={() => move(i,-1)}><ArrowUp size={17}/></button>
        <button disabled={i === data.length - 1} aria-label={"Move " + item + " " + (i + 1) + " down"} onClick={() => move(i,1)}><ArrowDown size={17}/></button>
        <button aria-label={"Remove " + item + " " + (i + 1)} onClick={() => {
          if (confirm("Remove " + item.toLowerCase() + " " + (i + 1) + "? Save changes to confirm.")) update(data.filter((_, j) => j !== i));
        }}><Trash2 size={16}/></button>
      </div>
      <div className="edit-grid">
        {Object.keys(labels).map(key => {
          const value = entry[key] ?? "";
          const set = (next: string | string[]) => update(data.map((old,j) => j === i ? { ...old, [key]: next } : old));
          if (key === "items" && Array.isArray(value)) return <div className="wide grid gap-3" key={key}>
            <p className="muted text-sm">Skill name and proficiency</p>
            {value.map((entry, n) => {
              const { name, level } = skillParts(entry);
              const updateSkill = (label: string, rating: string) =>
                set(value.map((v, j) => j !== n ? v : rating ? label + " | " + rating : label));
              return <div className="skill-rating" key={n}>
                <input aria-label={"Skill " + (n + 1)} placeholder="Skill name" value={name}
                  onChange={e => updateSkill(e.target.value, level)} />
                <select aria-label={"Proficiency for " + (name || "skill " + (n + 1))}
                  value={level} onChange={e => updateSkill(name, e.target.value)}>
                  <option value="">Unrated</option>
                  {levels.map(l => <option key={l}>{l}</option>)}
                </select>
                <button aria-label={"Remove skill " + name} onClick={() => set(value.filter((_, j) => j !== n))}><Trash2 size={16}/></button>
              </div>;
            })}
            <button className="button secondary add-item" onClick={() => set([...value, ""])}><Plus size={16}/>Add skill</button>
          </div>;
          if (Array.isArray(value)) return <Lines key={key} label={labels[key]} value={value} update={set} />;
          if (key === "href" || key === "image") return <Attachment label={labels[key]} key={key} files={files} pdf={key === "href"} value={value} update={set} />;
          return <Field key={key} label={labels[key]} value={value} update={set}
            rows={["description", "details"].includes(key) ? 4 : undefined} />;
        })}
      </div>
    </section>)}
    {data.length < max && <button className="button secondary add-item" onClick={() => update([...data, blank])}>
      <Plus size={17}/>Add {item.toLowerCase()}
    </button>}
  </>;
}
