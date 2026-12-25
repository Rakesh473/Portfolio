import { heroParts, type HeroPart } from "@/config/hero";
import { fonts } from "@/config/appearance";
import { layoutKeys, sectionKeys } from "@/config/navigation";
import { z } from "zod";

const text = (max = 160) => z.string().trim().min(1, "Enter a value.").max(max);
const lines = (max = 120) => z.array(text(max)).min(1, "Enter at least one line.").max(60);
const url = z.url({ protocol: /^https$/ }).max(1500);
const link = z.union([url, z.literal("")]).optional();
const stat = z.strictObject({ label: text(), value: text(40) });
export const mediaName = /^[a-f0-9-]{36}\.(pdf|jpg|png|webp)$/;
const media = (pdf: boolean) => z.string().refine(path =>
  path.startsWith("/media/") && mediaName.test(path.slice(7)) && path.endsWith(".pdf") === pdf,
  "Choose a valid file.");
const optionalImage = z.union([media(false), z.literal("")]).optional();
const list = <T extends z.ZodType>(entry: T) => z.array(entry).max(60);

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const palette = z.strictObject({ paper: hex, tint: hex, panel: hex, ink: hex, soft: hex, accent: hex, btn: hex });
const font = z.enum(Object.keys(fonts) as (keyof typeof fonts)[]);
const scale = z.number().int().min(75).max(125);

const percent = z.number().int().min(0).max(200);
const offset = z.number().int().min(-30).max(30);
const placement = z.strictObject({
  size: z.number().int().min(50).max(150), x: offset, y: offset,
  rotation: z.number().int().min(-180).max(180),
  pitch: z.number().int().min(-15).max(45), yaw: offset,
});
function heroDevice(limit: number) {
  const distance = z.number().int().min(-limit).max(limit);
  return z.partialRecord(z.enum(Object.keys(heroParts) as HeroPart[]),
    z.strictObject({ size: z.number().int().min(75).max(150), x: distance, y: distance }));
}

export const siteSchema = z.strictObject({
  heroSettings: z.strictObject({ desktop: heroDevice(80), mobile: heroDevice(24) }).optional(),
  chipPlacement: z.strictObject({ desktop: placement, mobile: placement }).optional(),
  chip: z.strictObject({
    text: z.string().max(12), subtitle: z.string().max(32), marking: z.string().max(24),
    face: hex, metal: hex, lettering: hex, board: hex, trace: hex, glow: hex,
    brightness: percent, speed: percent.min(25), tilt: percent, lift: percent.max(125),
    motion: z.boolean(), pulses: z.boolean(), continuous: z.boolean(),
  }).optional(),
  appearance: z.strictObject({
    dark: palette, light: palette, headingFont: font, bodyFont: font, labelFont: font,
    heroSize: scale, titleSize: scale, cardSize: scale, bodySize: scale.min(90),
  }).optional(),
  labels: z.strictObject({
    projectsButton: text(35), contactButton: text(35), interestsHeading: text(80),
    repositoriesLink: text(60), footerLink: text(40), submitButton: text(35),
  }).default({ projectsButton: "View projects", contactButton: "Contact", interestsHeading: "Areas of interest",
    repositoriesLink: "Browse repositories", footerLink: "Back to top", submitButton: "Submit" }),
  layout: z.array(z.union([
    z.strictObject({ key: z.enum(layoutKeys), visible: z.boolean(), style: z.enum(["original", "cards", "timeline", "text"]).optional() }),
    z.strictObject({ key: z.string().regex(/^custom-[a-f0-9-]{36}$/), visible: z.boolean(),
      name: text(32), heading: z.string().trim().max(160), content: z.string().trim().max(10000),
      style: z.enum(["text", "cards", "timeline"]).optional(),
      entries: list(z.strictObject({
        title: text(200), period: z.string().trim().max(100), description: z.string().trim().max(5000),
        url: link, linkLabel: z.string().trim().max(80), image: optionalImage,
      })).optional(),
    }).refine(row => !!row.content || !!row.entries?.length, "Enter content or add an entry."),
  ])).refine(rows => {
    const keys = new Set(rows.map(row => row.key));
    return keys.size === rows.length && layoutKeys.every(key => keys.has(key));
  }, "Each section must appear once.").optional(),
  showFooter: z.boolean().optional(),
  showResumes: z.boolean().optional(),
  navigation: z.partialRecord(z.enum(sectionKeys), text(32)).optional(),
  headings: z.strictObject({
    about: text(), education: text(), skills: text(), projects: text(), experience: text(),
    achievements: text(), certifications: text(), contact: text(),
  }),
  name: text(90), initials: text(4), headline: text(), availability: text(), intro: text(1200),
  bio: lines(3000), targets: lines(), email: z.email().max(254),
  phone: text(30).regex(/^\+?[\d ()-]{7,29}$/, "Enter a valid phone number."),
  location: text(), contact: text(2000),
  socials: z.strictObject({ github: url, linkedin: url, handle: text(), linkedinName: text() }),
  highlights: z.array(stat).max(8), achievements: list(stat),
  education: list(z.strictObject({ period: text(), school: text(), course: text(), result: text() })),
  skills: list(z.strictObject({ category: text(), items: lines() })),
  experience: list(z.strictObject({ role: text(), company: text(), period: text(), tasks: lines(1500) })),
  certifications: list(z.strictObject({ title: text(300), issuer: text(), image: optionalImage })),
  resumes: list(z.strictObject({
    label: text(60), href: z.union([z.enum(["/resume.pdf", "/resume-software.pdf"]), media(true)]),
  })),
  projects: list(z.strictObject({
    title: text(), description: text(2000), details: text(5000), tags: lines(),
    image: z.union([z.enum(["/images/projects/lora.svg", "/images/projects/kmap.svg", "/images/projects/vision.svg"]), media(false)]),
    demo: link, github: link,
  })),
});
