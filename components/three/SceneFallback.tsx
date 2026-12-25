import Image from "next/image";
import { chipDefaults, type Chip, type Placement } from "@/config/chip";

export function SceneFallback({ chip, text, pose }: { pose: Placement; chip: Chip; text: string }) {
  if (pose.size === 100 && !pose.pitch && !pose.yaw && !pose.rotation && text === "JR" && Object.entries(chipDefaults).every(([k,v]) => chip[k as keyof Chip] === v)) {
    return <Image src="/chip.webp" className="scene-static" alt=""
      width={1116} height={900} loading="eager" fetchPriority="high" unoptimized />;
  }
  return <svg className="scene-static" viewBox="0 0 1100 900" aria-hidden>
    <rect width="1100" height="900" fill={chip.board}/>
    <g transform={"translate(550 455) scale(" + pose.size/100 + ") scale(1 " +
        Math.cos(-.81 + pose.pitch*Math.PI/180) + ") skewX(" + pose.yaw + ") rotate(" + (30+pose.rotation) + ")"}>
      {[0,90,180,270].map(angle => <g key={angle} transform={"rotate("+angle+")"}>
        {Array.from({ length: 18 }, (_,i) => {
          const x = (i-8.5)*19;
          const d = "M"+x+" -190 v-90 l"+x+" -150 v-490";
          return <g key={i}>
            <path d={d} fill="none" stroke={chip.trace} strokeWidth="3"/>
            {i%4 === 1 && <>
              <path d={d} fill="none" stroke={chip.glow} opacity={chip.brightness/200} strokeWidth="11"/>
              <path d={d} fill="none" stroke={chip.glow} opacity={Math.min(1,chip.brightness/100)} strokeWidth="4"/>
            </>}
            <rect x={x-5} y="-244" width="10" height="56" fill={chip.metal}/>
          </g>;
        })}
      </g>)}
      <rect x="-201" y="-187" width="402" height="402" rx="14" fill="#111"/>
      <rect x="-200" y="-200" width="400" height="400" rx="12" stroke={chip.metal} strokeWidth="6" fill={chip.face}/>
      <circle cx="-168" cy="-168" r="10" fill={chip.metal}/>
      <g fill={chip.lettering} textAnchor="middle" fontFamily="monospace">
        <text y="12" fontFamily="Georgia,serif" fontWeight="bold" fontSize={Math.min(134, 330/Math.max(1,text.length))}>{text}</text>
        <text y="62" fontSize={Math.min(21, 530/Math.max(1,chip.subtitle.length))}>{chip.subtitle}</text>
        <text x="-170" y="165" textAnchor="start" fontSize="14">{chip.marking}</text>
      </g>
    </g>
  </svg>;
}
