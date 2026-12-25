"use client";

import { Menu, X } from "lucide-react";
import { useRef, useState } from "react";

export function MobileMenu({ children, compact }: { children: React.ReactNode; compact: boolean }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <div className={compact ? "" : "lg:hidden"} onKeyDown={e => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }} onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
    }}>
      <button className="grid size-11 place-items-center" ref={trigger} type="button"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-controls="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <div id="menu" hidden={!open} className="mobile-links" onClick={() => setOpen(false)}>
        {children}
      </div>
    </div>
  );
}
