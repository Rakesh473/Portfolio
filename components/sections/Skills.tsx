import { sectionStyle } from "@/config/navigation";
import { Radio, Cpu, CodeXml, CircuitBoard, Terminal, Users, Database, Braces } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { skillParts } from "@/lib/skills";
import type { Site } from "@/types/site";

const icons = [CodeXml, Braces, Database, CircuitBoard, Radio, Cpu, Terminal, Users];
export function Skills({ site, index }: { site: Site; index: string }) {
  return (
    <section id="skills" className="section">
      <div className="wrap">
        <SectionHeading index={index} title={site.headings.skills} />
        <div className="skills" data-view={sectionStyle(site, "skills")}>
          {site.skills.map(({ category, items }, i) => {
            const Icon = category === "Soft skills" ? Users : category === "Design tools" ? CircuitBoard : icons[i % icons.length];
            return (
              <article key={i}>
                <h3>{category}</h3>
                <ul aria-label={category}>
                  {items.map((item, index) => {
                    const { name, level } = skillParts(item);
                    return <li key={index}>
                      <Icon size={16} strokeWidth={1.7} aria-hidden />
                      <span>{name}</span>
                      {level && <small>{level}</small>}
                    </li>;
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
