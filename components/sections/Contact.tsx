import { sectionStyle } from "@/config/navigation";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import type { Site } from "@/types/site";
import { ContactForm } from "@/components/ui/ContactForm";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Contact({ site, index }: { site: Site; index: string }) {
  return (
    <section id="contact" className="section">
      <div className="wrap">
        <div>
          <SectionHeading index={index} title={site.headings.contact} />
          <p className="body-copy bio">{site.contact}</p>
          <div data-view={sectionStyle(site, "contact")} className="mt-6 mb-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a className="profile-link" href={"mailto:" + site.email}><Mail size={17} />{site.email}</a>
            <a className="profile-link whitespace-nowrap" href={"tel:" + site.phone.replace(/\s/g, "")}>
              <Phone size={17} aria-hidden /><span className="sr-only">Call </span>{site.phone}
            </a>
            <a className="profile-link" href={site.socials.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn · {site.socials.linkedinName} <ArrowUpRight size={17} />
            </a>
            <p className="muted inline-flex items-center gap-2 text-sm"><MapPin size={17} /> {site.location}</p>
          </div>
        </div>
        <ContactForm submitLabel={site.labels.submitButton} email={site.email} />
      </div>
    </section>
  );
}
