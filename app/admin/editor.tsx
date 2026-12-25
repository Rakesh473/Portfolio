"use client";

import { LivePreview } from "./live-preview";
import { Appearance } from "./appearance";
import { HeroControls } from "./hero-controls";
import { ChipControls } from "./chip-controls";
import { Type, Cpu, Eye, Palette } from "lucide-react";
import { mediaPaths } from "@/lib/portfolio-media";
import { useEffect, useState } from "react";
import { Plus, ArrowUp, ArrowDown, ListOrdered, ArrowUpRight, Award, BriefcaseBusiness, Check, CodeXml, FileText, FolderOpen, GraduationCap, KeyRound, LayoutDashboard, LogOut, Mail, Save, Trophy, UserRound } from "lucide-react";
import { blockName, hasContent, layoutFor, navigation } from "@/config/navigation";
import { skillParts } from "@/lib/skills";
import type { Site } from "@/types/site";
import { AccessForm, request } from "./access";
import { Field, Lines, List, type Files } from "./fields";

const pages = {
  layout: ["Page layout", ListOrdered], appearance: ["Appearance", Palette], hero: ["Hero text & buttons", Type], chip: ["3D chip", Cpu], profile: ["Profile", LayoutDashboard], about: ["About", UserRound], education: ["Education", GraduationCap],
  skills: ["Skills", CodeXml], projects: ["Projects", FolderOpen], experience: ["Internships", BriefcaseBusiness],
  achievements: ["Achievements", Trophy], certifications: ["Certifications", Award],
  resumes: ["Résumés", FileText], contact: ["Contact & links", Mail], account: ["Change password", KeyRound],
} as const;
type Page = keyof typeof pages;

function cleanLines(data: Site) {
  const clean = (lines: string[]) => lines.map(s => s.trim()).filter(Boolean);
  return {
    ...data, bio: clean(data.bio), targets: clean(data.targets),
    skills: data.skills.map(s => ({ ...s, items: clean(s.items.filter(item => skillParts(item).name.trim())) })),
    projects: data.projects.map(p => ({ ...p, tags: clean(p.tags) })),
    experience: data.experience.map(e => ({ ...e, tasks: clean(e.tasks) })),
  };
}

export function Editor({ initial, version, temporary, githubEnabled }: {
  initial: Site; version: string; temporary: boolean; githubEnabled: boolean;
}) {
  const [mode, setMode] = useState<"light" | "dark">("dark");
  const [width, setWidth] = useState(1440);
  const [preview, showPreview] = useState(false);
  const [section, select] = useState<Page>("profile");
  const [saved, setSaved] = useState(initial);
  const [data, edit] = useState(initial);
  const [revision, setRevision] = useState(version);
  const [files] = useState<Files>(() => new Map());
  const [starter, setStarter] = useState(temporary);
  const [pending, setPending] = useState(false);
  const [error, report] = useState("");
  const [sync, setSync] = useState<"disabled" | "complete" | "failed" | undefined>();
  const dirty = JSON.stringify(data) !== JSON.stringify(saved);

  useEffect(() => {
    if (window.location.hash !== "#password") return;
    const frame = requestAnimationFrame(() => { select("account"); history.replaceState(null, "", "/admin"); });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change<K extends keyof Site>(key: K) {
    return (value: Site[K]) => {
      edit(old => ({ ...old, [key]: value }));
      report("");
    };
  }
  function navigate(key: Page) {
    select(key);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function discard() {
    if (!confirm("Discard unsaved changes in all sections?")) return;
    edit(saved);
    files.clear();
    report("");
  }
  async function persist() {
    setPending(true);
    report("");
    try {
      const form = new FormData();
      if (!dirty) {
        form.set("revision", revision);
        const result = await request("sync", form);
        setSync(result.sync);
        return;
      }
      form.set("site", JSON.stringify(cleanLines(data)));
      form.set("revision", revision);
      for (const path of mediaPaths(data)) {
        const file = files.get(path);
        if (file) form.set(path.slice(7), file);
      }
      const size = Array.from(form.values()).reduce((sum, v) => sum + (typeof v === "string" ? new Blob([v]).size : v.size), 0);
      if (size > 4 * 1024 ** 2) throw Error("Save smaller batches of files, up to 4 MB total.");
      const result = await request("save", form);
      setSync(result.sync);
      setSaved(result.site);
      edit(result.site);
      setRevision(result.revision);
      files.clear();
    } catch (e) {
      report(e instanceof Error ? e.message : "Could not save. Try again.");
    } finally {
      setPending(false);
    }
  }
  async function logout() {
    if (dirty) return report("Save or discard your edits before signing out.");
    try {
      await request("logout");
      window.location.reload();
    } catch {
      report("Could not sign out. Reload this page and try again.");
    }
  }
  const sectionName = (key: Page) => key === "hero" || key === "chip" || key === "appearance" || key === "layout" || key === "profile" || key === "account" || key === "resumes"
    ? pages[key][0] : saved.navigation?.[key] ?? navigation[key];
  const title = sectionName(section);
  const layout = layoutFor(data);
  function addSection() {
    const key = "custom-" + crypto.randomUUID();
    change("layout")([...layout, { key, visible: true, name: "", heading: "", content: "" }]);
    requestAnimationFrame(() => document.getElementById(key)?.querySelector("input")?.focus());
  }
  function moveSection(index: number, delta: number) {
    const next = [...layout];
    next.splice(index + delta, 0, ...next.splice(index, 1));
    change("layout")(next);
  }
  const header = section === "hero" || section === "chip" || section === "appearance" || section === "layout" || section === "profile" || section === "account" || section === "resumes" ? null :
    <div className="edit-card edit-grid">
      <Field label="Section name" hint="Menu and admin" value={data.navigation?.[section] ?? navigation[section]}
        update={v => change("navigation")({ ...data.navigation, [section]: v })} />
      <Field label="Section heading" hint="On the page" value={data.headings[section]} update={v => change("headings")({ ...data.headings, [section]: v })} />
    </div>;

  const publicField = (key: "name" | "initials" | "intro" | "headline" | "availability" | "email" | "phone" | "contact" | "location",
    label: string, rows?: number) => <Field label={label} value={data[key]} update={change(key)} rows={rows} />;
  const social = (key: keyof Site["socials"], label: string) =>
    <Field label={label} value={data.socials[key]} update={v => change("socials")({ ...data.socials, [key]: v })}/>;

  return <div className={preview ? "studio previewing" : "studio"}>
    <header className="studio-bar">
      <span className="brand">{saved.initials}<i>.</i></span><span className="editor-title">Portfolio editor</span>
      <button className="preview-toggle ml-auto" aria-pressed={preview} onClick={() => showPreview(!preview)}><Eye size={16}/>Live preview</button>
      <a className="profile-link saved-link" href="/" target="_blank" rel="noopener noreferrer">View site <ArrowUpRight size={16}/></a>
      <button onClick={logout}><LogOut size={16}/>Sign out</button>
    </header>
    <div className="studio-body">
      <nav aria-label="Editor sections">
        <p className="micro">Workspace</p>
        {(Object.keys(pages) as Page[]).map(key => {
          const [, Icon] = pages[key];
          return <button key={key} aria-current={section === key ? "page" : undefined} onClick={() => navigate(key)}>
            <Icon size={17}/>{sectionName(key)}{key === "account" && starter && <i/>}
          </button>;
        })}
      </nav>
      <main>
        <select aria-label="Edit section" value={section} onChange={e => navigate(e.target.value as Page)}>
          {(Object.keys(pages) as Page[]).map(key => <option value={key} key={key}>{sectionName(key)}</option>)}
        </select>
        {starter && section !== "account" && <button className="starter" onClick={() => navigate("account")}>
          <KeyRound size={16}/>Set a personal password <ArrowUpRight size={15}/>
        </button>}
        <h1>{title}</h1>
        <fieldset className="fields" disabled={pending}>
          <legend className="sr-only">{title} settings</legend>
          {header}
          {section === "hero" && <HeroControls settings={data.heroSettings} update={change("heroSettings")} width={width} setWidth={setWidth}/>} 
          {section === "chip" && <ChipControls width={width} setWidth={setWidth} placement={data.chipPlacement} position={change("chipPlacement")} chip={data.chip} initials={data.initials} update={change("chip")}/>} 
          {section === "appearance" && <Appearance value={data.appearance} update={change("appearance")} mode={mode} setMode={setMode}/> }
          {section === "layout" && <>
            <p className="muted">Use the arrows to reorder sections. Uncheck a section to hide it without deleting its content. Choose a layout for each section or select Original to restore its design. Hero layouts apply to highlights and Contact layouts apply to contact details.</p>
            <div className="edit-card">
              {layout.map((row, i) => {
                const { key, visible } = row;
                const name = blockName(data, key);
                const update = (field: "name" | "heading" | "content" | "style" | "entries", value: string | Record<string, string | undefined>[]) =>
                  change("layout")(layout.map(item => item.key === key ? { ...item, [field]: value } : item));
                return <div key={key} className="layout-entry">
                <div className="layout-row">
                  <label><input type="checkbox" checked={visible}
                    onChange={() => change("layout")(layout.map(row => row.key === key ? { ...row, visible: !visible } : row))}/>
                    <span>{name}{!hasContent(data,key) && <small className="muted block">Empty section</small>}</span>
                  </label>
                  {!("content" in row) && <select className="section-style" aria-label={name + " layout"}
                    value={row.style ?? "original"} onChange={e => update("style",e.target.value)}>
                    <option value="original">Original</option>
                    <option value="cards">Cards</option>
                    <option value="timeline">Timeline</option>
                    <option value="text">Plain text</option>
                  </select>}
                  <button aria-label={"Move " + name + " up"} disabled={i === 0} onClick={() => moveSection(i,-1)}><ArrowUp size={18}/></button>
                  <button aria-label={"Move " + name + " down"} disabled={i === layout.length-1} onClick={() => moveSection(i,1)}><ArrowDown size={18}/></button>
                </div>
                {"content" in row && <div className="edit-grid py-4" id={key}>
                  <Field label="Section name" hint="Menu" value={row.name} update={v => update("name",v)}/>
                  <Field label="Heading (optional)" value={row.heading} update={v => update("heading",v)}/>
                  <label className="wide">Entry layout
                    <select className="entry-style" value={row.style ?? "text"} onChange={e => update("style",e.target.value)}>
                      <option value="text">Plain text</option><option value="cards">Cards</option><option value="timeline">Timeline</option>
                    </select>
                  </label>
                  <Field label="Content" hint="Optional with entries" rows={4} value={row.content} update={v => update("content",v)}/>
                  <div className="wide grid min-w-0 gap-4">
                    <List item="Entry" data={row.entries ?? []} files={files} update={entries => update("entries",entries)}
                      blank={{ title: "", description: "", period: "", url: "", linkLabel: "", image: "" }}
                      labels={{ title: "Entry title", period: "Date or period (optional)", description: "Description (optional)",
                        url: "HTTPS link (optional)", linkLabel: "Link text (optional)", image: "Entry image" }}/>
                  </div>
                  <button className="button secondary add-item" onClick={() => {
                    if (confirm("Remove " + name + " and its content?")) change("layout")(layout.filter(item => item.key !== key));
                  }}>Remove section</button>
                </div>}
                </div>;
              })}
              <button className="button secondary mt-4" onClick={addSection}><Plus size={16}/>Add section</button>
            </div>
            <div className="edit-card">
              <div className="layout-row"><label><input type="checkbox" checked={data.showResumes !== false} onChange={e => change("showResumes")(e.target.checked)}/>Résumé menu</label></div>
              <div className="layout-row"><label><input type="checkbox" checked={data.showFooter !== false} onChange={e => change("showFooter")(e.target.checked)}/>Footer</label></div>
            </div>
          </>}
          {section === "profile" && <>
            <div className="edit-card edit-grid">
              {publicField("name", "Full name")}{publicField("initials", "Logo initials")}
              {publicField("headline", "Headline")}{publicField("availability", "Availability")}
              {publicField("intro", "Introduction", 4)}
              {Object.entries(data.labels).map(([key, value]) => <Field key={key}
                label={key.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase())}
                value={value} update={v => change("labels")({ ...data.labels, [key]: v })} />)}
            </div>
            <h2>Highlights</h2>
            <List data={data.highlights} files={files} update={change("highlights")} item="Highlight" max={8}
              blank={{ label: "", value: "" }} labels={{ value: "Value", label: "Label" }}/>
          </>}
          {section === "about" && <div className="edit-card edit-grid">
            <Lines label="Bio paragraphs" rows={9} value={data.bio} update={change("bio")}/>
            <Lines label="Areas of interest" rows={6} value={data.targets} update={change("targets")}/>
          </div>}
          {section === "education" && <List data={data.education} files={files} item="Qualification" update={change("education")}
            blank={{ school: "", course: "", period: "", result: "" }}
            labels={{ school: "Institution", course: "Course", period: "Dates", result: "Result" }}/>}
          {section === "skills" && <List data={data.skills} files={files} item="Category" update={change("skills")}
            blank={{ category: "", items: [] }} labels={{ category: "Category name", items: "Skills and tools" }}/>}
          {section === "projects" && <List data={data.projects} files={files} item="Project" update={change("projects")}
            blank={{ title: "", description: "", details: "", tags: [], image: "/images/projects/kmap.svg" }}
            labels={{ title: "Title", image: "Cover", description: "Description", details: "Technical details",
              tags: "Technology tags", demo: "Live demo URL (optional)", github: "GitHub URL (optional)" }}/>}
          {section === "experience" && <List data={data.experience} files={files} item="Internship" update={change("experience")}
            blank={{ role: "", company: "", period: "", tasks: [] }}
            labels={{ role: "Role", company: "Company", period: "Dates", tasks: "Responsibilities" }}/>}
          {section === "achievements" && <List data={data.achievements} files={files} item="Achievement" update={change("achievements")}
            blank={{ value: "", label: "" }} labels={{ value: "Result", label: "Description" }}/>}
          {section === "certifications" && <List data={data.certifications} files={files} item="Certification" update={change("certifications")}
            blank={{ title: "", issuer: "" }} labels={{ title: "Certificate name", issuer: "Issued by", image: "Certificate image" }}/>}
          {section === "resumes" && <List data={data.resumes} files={files} item="Résumé" update={change("resumes")}
            blank={{ label: "", href: "" }} labels={{ label: "Menu label", href: "PDF" }}/>}
          {section === "contact" && <div className="edit-card edit-grid">
            {publicField("email", "Contact email recipient")}{publicField("phone", "Phone number")}
            {publicField("location", "Location")}{publicField("contact", "Contact introduction", 4)}
            {social("github", "GitHub URL")}{social("handle", "GitHub username")}
            {social("linkedin", "LinkedIn URL")}{social("linkedinName", "LinkedIn name")}
          </div>}
          {section === "account" && <div className="edit-card"><AccessForm change onSuccess={() => setStarter(false)}/></div>}
        </fieldset>
      </main>
    </div>
    {preview && <LivePreview width={width} setWidth={setWidth} mode={mode} data={cleanLines(data)} files={files} section={section} close={() => showPreview(false)}/>}
    <div className="save-bar">
      {error ? <span role="alert">{error}</span> :
        <span role="status">{pending ? "Saving…" : dirty ? "Unsaved changes" :
          sync === "failed" ? "Saved. GitHub sync failed." :
          sync === "disabled" ? "Saved. GitHub sync is off." :
          sync === "complete" ? "Saved and synced to GitHub" : <><Check size={16}/>Changes saved</>}</span>}
      {dirty && <button onClick={discard} disabled={pending}>Discard</button>}
      <button className="button primary" onClick={persist} disabled={pending || (!dirty && !githubEnabled)}><Save size={16}/>{pending ? "Saving…" : dirty || !githubEnabled ? "Save changes" : sync === "failed" ? "Retry sync" : "Sync to GitHub"}</button>
    </div>
  </div>;
}
