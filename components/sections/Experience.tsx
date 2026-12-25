import { sectionStyle } from "@/config/navigation";
import type { Site } from "@/types/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Timeline } from "@/components/ui/Timeline";

export function Experience({ site, index }: { site: Site; index: string }) {
  return (
    <section id="internships" className="section">
      <div className="wrap" id="experience">
        <SectionHeading index={index} title={site.headings.experience} />
        <Timeline style={sectionStyle(site, "experience")} kind="internships" entries={site.experience.map(entry => ({
          title: entry.role, period: entry.period, subtitle: entry.company, tasks: entry.tasks,
        }))} />
      </div>
    </section>
  );
}
