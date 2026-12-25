"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, Monitor, Smartphone, X } from "lucide-react";
import { mediaPaths } from "@/lib/portfolio-media";
import type { Site } from "@/types/site";
import type { Files } from "./fields";

export function LivePreview({ data, files, section, close, mode, width, setWidth }: {
  width: number; setWidth: (width: number) => void;
  mode: "dark" | "light"; data: Site; files: Files; section: string; close: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [expanded, expand] = useState(false);
  const [ready, setReady] = useState(false);
  const [size, resize] = useState({ width: 1, height: 1 });
  const scale = Math.min(1, size.width / width);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => resize(entry.contentRect));
    observer.observe(stage.current!);
    function receive(e: MessageEvent) {
      if (e.source === frame.current?.contentWindow && e.origin === location.origin && e.data?.type === "preview-ready") setReady(true);
    }
    function escape(e: KeyboardEvent) { if (e.key === "Escape") close(); }
    window.addEventListener("message", receive);
    window.addEventListener("keydown", escape);
    return () => {
      observer.disconnect();
      window.removeEventListener("message", receive);
      window.removeEventListener("keydown", escape);
    };
  }, [close]);

  useEffect(() => {
    if (!ready) return;
    const urls = new Map<string, string>();
    const timer = setTimeout(() => {
      for (const path of new Set(mediaPaths(data))) {
        const file = files.get(path);
        if (file) urls.set(path, URL.createObjectURL(file));
      }
      const site = JSON.parse(JSON.stringify(data, (key, value) =>
        key === "image" || key === "href" ? urls.get(value) ?? value : value));
      frame.current?.contentWindow?.postMessage({
        type: "portfolio-draft", site, width, mode, section: section === "experience" ? "internships" : section,
      }, location.origin);
    }, 100);
    return () => {
      clearTimeout(timer);
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [data, files, ready, section, width, mode]);

  return <aside className={"live-preview" + (expanded ? " expanded" : "")} aria-label="Live preview">
    <div className="preview-tools">
      <button aria-pressed={width === 1440} onClick={() => setWidth(1440)}><Monitor size={16}/>Desktop</button>
      <button aria-pressed={width === 390} onClick={() => setWidth(390)}><Smartphone size={16}/>Mobile</button>
      <button className="expand-preview" aria-label={expanded ? "Shrink preview" : "Expand preview"} onClick={() => expand(!expanded)}>
        {expanded ? <Minimize2 size={18}/> : <Maximize2 size={18}/>}
      </button>
      <button aria-label="Close preview" onClick={close}><X size={20}/></button>
    </div>
    <div className="preview-stage" ref={stage}>
      <iframe ref={frame} title="Draft portfolio" src="/preview" style={{
        width, height: Math.ceil(size.height / scale), transform: "scale(" + scale + ")",
      }}/>
    </div>
    <p className="muted text-xs text-center">{width} px · Draft only · External links and sending disabled</p>
  </aside>;
}
