import { sectionStyle } from "@/config/navigation";
import type { Site } from "@/types/site";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function About({ site, index }: { site: Site; index: string }) {
  return (
    <section id="about" className="section">
      <div className="wrap">
        <SectionHeading index={index} title={site.headings.about} />
        <div data-view={sectionStyle(site, "about")} className="bio">
          {site.bio.map(p => <p className="body-copy mb-4" key={p}>{p}</p>)}
        </div>
        <h3 className="micro mt-7 mb-4">{site.labels.interestsHeading}</h3>
        <ul className="flex flex-wrap gap-2">
          {site.targets.map(item => <li key={item} className="tag">{item}</li>)}
        </ul>
      </div>
    </section>
  );
}
