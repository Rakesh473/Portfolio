import type { Chip } from "@/config/chip";
import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import { useTextureDrawing } from "./texture";

function pulse(c: CanvasRenderingContext2D) {
  const gradient = c.createRadialGradient(512,512,0,512,512,512);
  gradient.addColorStop(0,"#ffffff");
  gradient.addColorStop(.12,"#ffffff");
  gradient.addColorStop(.29,"#ffffffaa");
  gradient.addColorStop(1,"#ffffff00");
  c.fillStyle = gradient;
  c.fillRect(0,0,1024,1024);
}

// Transmit pulses along the four banks of copper traces.
export function SignalWaves({ compact, chip }: { compact: boolean; chip: Chip }) {
  const invalidate = useThree(s => s.invalidate);
  const map = useTextureDrawing(64, pulse);
  const group = useRef<Group>(null);
  const elapsed = useRef(0);
  const count = compact ? 14 : 22;
  useFrame((_,dt) => {
    elapsed.current += Math.min(dt,.05) * chip.speed / 100;
    if (chip.continuous) invalidate();
    group.current?.children.forEach((bank,side) => {
      bank.children.forEach((light,index) => {
        const i = (6-side)%5 + index*5;
        const y = (i-(count-1)/2)*3.08/count;
        const turn = 2.43 + (1.54-Math.abs(y))*.84;
        const t = (elapsed.current*.37 + side*.33 + index*.47)%1;
        const x = 2.2 + t*2.05;
        const h = Math.min(Math.abs(y)*1.3,Math.max(0,x-turn));
        light.position.set(x,y+Math.sign(y)*h,.026);
        light.scale.setScalar(.36*Math.sqrt(chip.brightness/100)*Math.sin(t*Math.PI));
      });
    });
  });
  return (
    <group ref={group}>
      {[0,1,2,3].map(side => (
        <group key={side} rotation-z={(side+1)*Math.PI/2}>
          {Array.from({length:compact ? 2 : 4},(_,i) => (
            <sprite key={i}><spriteMaterial color={chip.glow} transparent map={map} depthWrite={false} /></sprite>
          ))}
        </group>
      ))}
    </group>
  );
}
