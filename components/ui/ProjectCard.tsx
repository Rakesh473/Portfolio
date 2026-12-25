import Image from "next/image";
import { ArrowUpRight, Plus } from "lucide-react";
import type { Project } from "@/types/site";
import { TiltCard } from "./TiltCard";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <TiltCard>
      <Image unoptimized src={project.image} alt="" width={640} height={340} className="aspect-[640/340] w-full object-cover" />
      <div className="project-body p-6">
        <h3>{project.title}</h3>
        <p className="muted my-4 leading-relaxed">{project.description}</p>
        <ul className="flex flex-wrap gap-2">
          {project.tags.slice(0, 3).map(tag => <li key={tag} className="tag">{tag}</li>)}
        </ul>
        <details>
          <summary>Technical details <Plus size={18} /></summary>
          <p className="muted my-4 leading-relaxed">{project.details}</p>
          <ul className="flex flex-wrap gap-2">
            {project.tags.slice(3).map(tag => <li key={tag} className="tag">{tag}</li>)}
          </ul>
        </details>
        {Object.entries({"Live demo": project.demo, GitHub: project.github}).map(([label, url]) =>
          url && <a key={label} href={url} className="profile-link mt-3 mr-4"
            target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight size={16}/></a>
        )}
      </div>
    </TiltCard>
  );
}
