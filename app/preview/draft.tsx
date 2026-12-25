"use client";

import { useEffect, useState } from "react";
import { Portfolio } from "@/components/Portfolio";
import type { Site } from "@/types/site";

export function Draft() {
  const [draft, setDraft] = useState<{ mode: string; site: Site; section: string; width: number }>();
  useEffect(() => {
    if (parent === window) return;
    function receive(event: MessageEvent) {
      if (event.origin !== location.origin || event.source !== parent || event.data?.type !== "portfolio-draft") return;
      document.documentElement.classList.toggle("light", event.data.mode === "light");
      setDraft(event.data);
    }
    window.addEventListener("message", receive);
    parent.postMessage({ type: "preview-ready" }, location.origin);
    return () => window.removeEventListener("message", receive);
  }, []);
  const section = draft?.section;
  const width = draft?.width;
  useEffect(() => {
    if (!section) return;
    const id = requestAnimationFrame(() => {
      const target = section === "chip" ? document.querySelector(".visual") : document.getElementById(section);
      if (target) target.scrollIntoView({ behavior: "instant", block: section === "chip" ? "center" : "start" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(id);
  }, [section, width]);

  if (!draft) return <p className="muted p-6">Waiting for the editor…</p>;
  return <div onSubmitCapture={event => { event.preventDefault(); event.stopPropagation(); }}
    onClickCapture={event => {
      const link = (event.target as Element).closest("a");
      if (link && !link.getAttribute("href")?.startsWith("#")) event.preventDefault();
    }}>
    <Portfolio site={draft.site}/>
  </div>;
}
