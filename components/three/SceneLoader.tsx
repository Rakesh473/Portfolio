"use client";

import { chipDefaults, defaultPlacement, type Chip } from "@/config/chip";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneVisibility } from "@/hooks/useSceneVisibility";
import { SceneFallback } from "./SceneFallback";

const Scene = dynamic(() => import("./ElectronicsScene"), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

const mobileQuery = "(max-width: 767px)";
function subscribe(resize: () => void) {
  const media = matchMedia(mobileQuery);
  media.addEventListener("change", resize);
  return () => media.removeEventListener("change", resize);
}

export function SceneLoader({ initials, chip = chipDefaults, placement = defaultPlacement }: {
  initials: string; chip?: Chip; placement?: typeof defaultPlacement;
}) {
  const mobile = useSyncExternalStore(subscribe, () => matchMedia(mobileQuery).matches, () => false);
  const pose = mobile ? placement.mobile : placement.desktop;
  const text = chip.text.trim() || initials;
  const fallback = <SceneFallback pose={pose} chip={chip} text={text}/>;
  const ref = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const reduced = useReducedMotion();
  const active = useSceneVisibility(ref);
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (reduced || !active || started || failed) return;
    let frame = 0;
    const start = () => {
      if (!frame) frame = requestAnimationFrame(probe);
    };
    const probe = () => {
      const gl = document.createElement("canvas").getContext("webgl2");
      if (!gl) return setFailed(true);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      setStarted(true);
    };
    // Keep the initial mobile view lightweight until the visitor interacts.
    const events = ["pointerdown", "pointermove", "keydown", "scroll"];
    if (window.parent === window && matchMedia("(max-width: 767px)").matches) {
      events.forEach(name => window.addEventListener(name, start, { passive: true }));
    } else start();
    return () => {
      cancelAnimationFrame(frame);
      events.forEach(name => window.removeEventListener(name, start));
    };
  }, [active, started, reduced, failed]);

  // Preserve the first touch or mouse position while the 3D bundle loads.
  useEffect(() => {
    if (reduced || !active || ready || failed) return;
    const remember = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener("pointerdown", remember);
    window.addEventListener("pointermove", remember);
    return () => {
      window.removeEventListener("pointerdown", remember);
      window.removeEventListener("pointermove", remember);
    };
  }, [active, reduced, ready, failed]);

  return (
    <div className="visual">
      <div ref={ref} className="scene" style={{ translate: pose.x + "% " + pose.y + "%" }} data-paused={!active} aria-hidden>
        {(!active || !ready || reduced || failed) && fallback}
        {!reduced && started && !failed && (
          <SceneBoundary fallback={fallback}>
            <Scene pose={pose} chip={chip} active={active} pointer={pointer} initials={text} onReady={() => setReady(true)} onLost={() => setFailed(true)} />
          </SceneBoundary>
        )}
      </div>
    </div>
  );
}
