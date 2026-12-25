"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";

function setTheme(light: boolean) {
  document.documentElement.classList.toggle("light", light);
}

export function ThemeToggle() {
  useEffect(() => {
    if (window.parent !== window) return;
    try { setTheme(localStorage.getItem("portfolio-theme") === "light"); } catch {}
  }, []);
  return (
    <button type="button" className="theme" aria-label="Switch light and dark theme" onClick={() => {
      const light = !document.documentElement.classList.contains("light");
      setTheme(light);
      if (window.parent !== window) return;
      try { localStorage.setItem("portfolio-theme", light ? "light" : "dark"); } catch {}
    }}>
      <Sun size={19} /><Moon size={19} />
    </button>
  );
}
