import { sectionStyle } from "@/config/navigation";
import { PortfolioImage } from "@/components/ui/PortfolioImage";
import { Award } from "lucide-react";
import type { Site } from "@/types/site";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Certifications({ site, index }: { site: Site; index: string }) {
  const style = sectionStyle(site, "certifications");
  return (
    <section id="certifications" className="section">
      <div className="wrap">
        <SectionHeading index={index} title={site.headings.certifications} />
        <ul className={"entries entries-" + (style === "original" ? "cards" : style)}>
          {site.certifications.map((item, i) => (
            <li key={i} className="credential">
              {item.image && <PortfolioImage src={item.image} title={item.title}/>}
              <div className="entry-copy">
              <Award size={22} className="accent" aria-hidden />
              <h3>{item.title}</h3>
              <p className="muted text-sm">{item.issuer}</p>
            </div></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
