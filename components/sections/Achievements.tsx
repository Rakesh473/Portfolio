import { sectionStyle } from "@/config/navigation";
import type { Site } from "@/types/site";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Achievements({ site, index }: { site: Site; index: string }) {
  return (
    <section id="achievements" className="section">
      <div className="wrap" id="credentials">
        <SectionHeading index={index} title={site.headings.achievements} />
        <ul className="achievements" data-view={sectionStyle(site, "achievements")}>
          {site.achievements.map((item, i) => (
            <li key={i}>
              <strong className="accent">{item.value}</strong>
              <p className="muted">{item.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
