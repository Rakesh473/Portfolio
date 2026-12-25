import { BriefcaseBusiness, GraduationCap } from "lucide-react";

type Entry = {
  period: string;
  title: string;
  subtitle: string;
  result?: string;
  tasks?: string[];
};

export function Timeline({ entries, kind, style }: { style: string; entries: Entry[]; kind: "education" | "internships" }) {
  const Icon = kind === "education" ? GraduationCap : BriefcaseBusiness;
  return (
    <ol className="timeline" data-view={style}>
      {entries.map((entry, index) => (
        <li className="milestone" key={index}>
          <p className="micro period">{entry.period}</p>
          <span className="node" aria-hidden><Icon size={21} strokeWidth={1.7} /></span>
          <article className="milestone-body">
            <h3>{entry.title}</h3>
            <p className="muted">{entry.subtitle}</p>
            {entry.result && <p className="result">{entry.result}</p>}
            {entry.tasks && (
              <ul className="muted mt-5 list-disc space-y-2 pl-5 leading-relaxed">
                {entry.tasks.map(task => <li key={task}>{task}</li>)}
              </ul>
            )}
          </article>
        </li>
      ))}
    </ol>
  );
}
