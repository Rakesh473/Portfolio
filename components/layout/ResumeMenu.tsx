"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download } from "lucide-react";
import type { Site } from "@/types/site";

export function ResumeMenu({ resumes }: { resumes: Site["resumes"] }) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  return (
    <div className="relative" ref={wrapper}
      onBlur={e => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={e => {
        if (e.key === "Escape") {
          setOpen(false);
          trigger.current?.focus();
        }
      }}>
      <button ref={trigger} type="button" className="button resume"
        aria-controls="resume-options" aria-expanded={open} onClick={() => setOpen(!open)}>
        Résumés <ChevronDown size={16} aria-hidden />
      </button>
      <div id="resume-options" className="resume-options" hidden={!open}>
        {resumes.map(({ label, href }, index) => (
          <a key={index} href={href} download onClick={() => {
            setOpen(false);
            trigger.current?.focus();
          }}>
            <Download size={16} aria-hidden /> {label} <span>PDF</span>
          </a>
        ))}
      </div>
    </div>
  );
}
