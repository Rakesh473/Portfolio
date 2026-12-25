import type { Site } from "@/types/site";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { ArrowUp } from "lucide-react";

export function Footer({ site }: { site: Site }) {
  return (
    <footer className="wrap muted flex flex-wrap items-center justify-between gap-5 py-9 text-sm">
      <p>© {new Date().getFullYear()} {site.name} · {site.headline}</p>
      <SocialLinks site={site} />
      <a href="#main" className="profile-link">{site.labels.footerLink} <ArrowUp size={16} /></a>
    </footer>
  );
}
