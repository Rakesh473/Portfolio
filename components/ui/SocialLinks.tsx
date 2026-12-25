import type { Site } from "@/types/site";
import { Mail } from "lucide-react";

export function SocialLinks({ site }: { site: Site }) {
  return (
    <div className="socials flex items-center gap-5">
      <a href={site.socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
        <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.56v-2.2c-3.22.7-3.9-1.36-3.9-1.36-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.17.08 1.78 1.2 1.78 1.2 1.04 1.78 2.72 1.27 3.38.97.1-.75.4-1.27.74-1.56-2.57-.29-5.28-1.29-5.28-5.73 0-1.27.45-2.3 1.2-3.12-.12-.3-.52-1.48.11-3.08 0 0 .98-.31 3.2 1.19a11 11 0 0 1 5.81 0c2.22-1.5 3.19-1.19 3.19-1.19.64 1.6.24 2.78.12 3.08.74.82 1.19 1.85 1.19 3.12 0 4.45-2.71 5.43-5.3 5.72.42.36.79 1.07.79 2.16v3.2c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/>
        </svg>
      </a>
      <a href={site.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path fillRule="evenodd" d="M3 1h18a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Zm2 8h3v10H5zm1.5-4.8a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM10 9h3v1.4c.5-1 1.6-1.7 3.1-1.7 3.2 0 3.9 2.1 3.9 4.9V19h-3.1v-5c0-1.2 0-2.7-1.8-2.7-1.8 0-2 1.3-2 2.6V19H10z"/>
        </svg>
      </a>
      <a href={"mailto:" + site.email} aria-label="Email"><Mail size={23} strokeWidth={1.8} /></a>
    </div>
  );
}
