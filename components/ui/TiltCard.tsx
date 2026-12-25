"use client";

export function TiltCard({ children }: { children: React.ReactNode }) {
  return (
    <article className="panel tilt flex flex-col overflow-hidden"
      onPointerMove={e => {
        if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const card = e.currentTarget;
        const box = card.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width - 0.5;
        const y = (e.clientY - box.top) / box.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${-6 * y}deg) rotateY(${6 * x}deg)`;
      }}
      onPointerLeave={e => { e.currentTarget.style.transform = ""; }}>
      {children}
    </article>
  );
}
