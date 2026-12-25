import { sectionStyle } from "@/config/navigation";
import { ArrowUpRight } from "lucide-react";
import type { Site } from "@/types/site";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Projects({ site, index }: { site: Site; index: string }) {
  return (
    <section id="projects" className="section">
      <div className="wrap">
        <SectionHeading index={index} title={site.headings.projects} />
        <div data-view={sectionStyle(site, "projects")} className="grid items-start gap-5 lg:grid-cols-3">
          {site.projects.map((project, i) => <ProjectCard key={i} project={project} />)}
        </div>
        <div id="github" className="mt-9 flex flex-wrap items-center justify-between gap-4">
          <a className="profile-link" href={site.socials.github} target="_blank" rel="noopener noreferrer">
            GitHub · @{site.socials.handle} <ArrowUpRight size={17} />
          </a>
          <a className="profile-link" href={site.socials.github + "?tab=repositories"} target="_blank" rel="noopener noreferrer">
            {site.labels.repositoriesLink} <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}
