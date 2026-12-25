import { appearanceStyle } from "@/lib/appearance";
import type { Site } from "@/types/site";
import { Custom } from "@/components/sections/Custom";
import { builtIn, customSection, visibleSections } from "@/config/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Education } from "@/components/sections/Education";
import { Achievements } from "@/components/sections/Achievements";
import { Certifications } from "@/components/sections/Certifications";
import { Skills } from "@/components/sections/Skills";
import { Projects } from "@/components/sections/Projects";
import { Experience } from "@/components/sections/Experience";
import { Contact } from "@/components/sections/Contact";


const components = { about: About, education: Education, skills: Skills, projects: Projects,
  experience: Experience, achievements: Achievements, certifications: Certifications, contact: Contact };

export function Portfolio({ site }: { site: Site }) {
  const order = visibleSections(site);
  const numbered = order.filter(key => key !== "hero");
  return (
    <div className="portfolio" style={appearanceStyle(site.appearance)}>
      <a className="skip" href="#main">Skip to content</a>
      <Navbar site={site} />
      <main id="main">
        {order.map(key => {
          const index = String(numbered.indexOf(key) + 1).padStart(2, "0");
          if (!builtIn(key)) {
            const row = customSection(site, key);
            return row && <Custom key={key} row={row} index={index} />;
          }
          if (key === "hero") return <Hero key={key} site={site} />;
          const Section = components[key];
          return <Section key={key} site={site} index={index} />;
        })}
      </main>
      {site.showFooter !== false && <Footer site={site} />}
    </div>
  );
}
