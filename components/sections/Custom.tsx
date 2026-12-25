import { ArrowUpRight } from "lucide-react";
import type { Site } from "@/types/site";
import { PortfolioImage } from "@/components/ui/PortfolioImage";
import { SectionHeading } from "@/components/ui/SectionHeading";

type CustomRow = Extract<NonNullable<Site["layout"]>[number], { content: string }>;

export function Custom({ row, index }: { row: CustomRow; index: string }) {
  return <section id={row.key} className="section">
    <div className="wrap">
      <SectionHeading index={index} title={row.heading || row.name} />
      {row.content && <p className="body-copy bio whitespace-pre-wrap">{row.content}</p>}
      {!!row.entries?.length && <ol className={"entries entries-" + (row.style ?? "text")}>
        {row.entries.map((entry, i) => <li key={i}>
          {entry.image && <PortfolioImage src={entry.image} title={entry.title}/>}
          <div className="entry-copy">
            {entry.period && <p className="micro">{entry.period}</p>}
            <h3>{entry.title}</h3>
            {entry.description && <p className="body-copy whitespace-pre-wrap">{entry.description}</p>}
            {entry.url && <a className="profile-link mt-4" href={entry.url} target="_blank" rel="noopener noreferrer">
              {entry.linkLabel || "View details"} <ArrowUpRight size={16} aria-hidden/>
            </a>}
          </div>
        </li>)}
      </ol>}
    </div>
  </section>;
}
