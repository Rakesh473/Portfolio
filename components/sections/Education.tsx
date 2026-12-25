import { sectionStyle } from "@/config/navigation";
import type { Site } from "@/types/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Timeline } from "@/components/ui/Timeline";

export function Education({ site, index }: { site: Site; index: string }) {
  return (
    <section id="education" className="section">
      <div className="wrap">
        <SectionHeading index={index} title={site.headings.education} />
        <Timeline style={sectionStyle(site, "education")} kind="education" entries={site.education.map(entry => ({
          title: entry.school, period: entry.period, subtitle: entry.course, result: entry.result,
        }))} />
      </div>
    </section>
  );
}
