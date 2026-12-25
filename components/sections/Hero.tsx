import { heroStyle } from "@/config/hero";
import { sectionStyle } from "@/config/navigation";
import { visibleSections } from "@/config/navigation";
import { ArrowUpRight, Mail } from "lucide-react";
import type { Site } from "@/types/site";
import { SceneLoader } from "@/components/three/SceneLoader";
import { SocialLinks } from "@/components/ui/SocialLinks";

export function Hero({ site }: { site: Site }) {
  const visible = visibleSections(site);
  const [family, ...given] = site.name.split(/\s+/);
  return (
    <section className="hero" aria-labelledby="hero-name">
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="availability" style={heroStyle(site.heroSettings,"availability")}>{site.availability}</p>
          <h1 id="hero-name" style={heroStyle(site.heroSettings,"name")}>{family} <em>{given.join(" ")}.</em></h1>
          <p className="headline" style={heroStyle(site.heroSettings,"headline")}>{site.headline}</p>
          <p className="intro" style={heroStyle(site.heroSettings,"intro")}>{site.intro}</p>
          <div className="actions flex flex-wrap gap-3">
            {visible.includes("projects") && <a style={heroStyle(site.heroSettings,"projects")} href="#projects" className="button primary">{site.labels.projectsButton} <ArrowUpRight size={18} /></a>}
            {visible.includes("contact") && <a style={heroStyle(site.heroSettings,"contact")} href="#contact" className="button secondary"><Mail size={17} /> {site.labels.contactButton}</a>}
          </div>
          <SocialLinks site={site} />
        </div>
        <SceneLoader placement={site.chipPlacement} chip={site.chip} initials={site.initials} />
      </div>
      {site.highlights.length > 0 && <dl data-view={sectionStyle(site, "hero")} className="wrap stats">
        {site.highlights.map(({ label, value }, i) => (
          <div key={i}>
            <dt>{label}</dt><dd>{value}</dd>
          </div>
        ))}
      </dl>}
    </section>
  );
}
