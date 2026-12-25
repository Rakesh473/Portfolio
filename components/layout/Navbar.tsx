import { blockName, visibleSections } from "@/config/navigation";
import type { Site } from "@/types/site";
import { ResumeMenu } from "./ResumeMenu";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar({ site }: { site: Site }) {
  const sections = visibleSections(site).filter(key => key !== "hero");
  const compact = sections.length > 9 || sections.reduce((total, key) => total + blockName(site, key).length, 0) > 80;
  const links = sections.map(key => (
    <a key={key} href={"#" + (key === "experience" ? "internships" : key)}>{blockName(site, key)}</a>
  ));
  return (
    <header className="topbar">
      <nav className="wrap flex h-full items-center justify-between" aria-label="Main">
        <a href="#main" className="brand" aria-label={site.initials + ". " + site.name + " home"}>{site.initials}<i>.</i></a>
        {!compact && <div className="navlinks hidden lg:flex">{links}</div>}
        <div className="flex items-center gap-2 sm:gap-4">
          <ThemeToggle />
          {site.showResumes !== false && site.resumes.length > 0 && <ResumeMenu resumes={site.resumes} />}
          {links.length > 0 && <MobileMenu compact={compact}>{links}</MobileMenu>}
        </div>
      </nav>
    </header>
  );
}
