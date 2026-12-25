import { chipDefaults, type Chip } from "@/config/chip";
import { RoundedBox } from "@react-three/drei";
import { useCallback, useMemo } from "react";
import { BoxGeometry, QuadraticBezierCurve3, TubeGeometry, Vector3, type Group } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useTextureDrawing } from "./texture";

function etch(c: CanvasRenderingContext2D, initials: string, face: string, lettering: string, subtitle: string, marking: string) {
  const fill = c.createLinearGradient(0, 0, 780, 1024);
  fill.addColorStop(0, "#535253");
  fill.addColorStop(.24, "#323234");
  fill.addColorStop(.74, "#141518");
  fill.addColorStop(1, "#29292a");
  c.fillStyle = face;
  c.fillRect(0, 0, 1024, 1024);
  c.globalAlpha = face === chipDefaults.face ? 1 : .24;
  c.fillStyle = fill;
  c.fillRect(0, 0, 1024, 1024);
  c.globalAlpha = 1;
  const grain = c.getImageData(0, 0, c.canvas.width, c.canvas.height);
  let seed = 234;
  for (let i = 0; i < grain.data.length; i += 4) {
    seed = Math.imul(seed, 16807) >>> 0;
    const noise = (seed / 4294967296 - .5) * 33;
    for (let j = 0; j < 3; j++) grain.data[i+j] += noise;
  }
  c.putImageData(grain, 0, 0);
  c.strokeStyle = "#85817a";
  c.lineWidth = 2;
  c.strokeRect(15, 15, 994, 994);
  c.fillStyle = "#151515";
  c.beginPath();
  c.arc(85, 85, 27, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  const gold = c.createLinearGradient(280, 300, 720, 660);
  gold.addColorStop(0, "#efc081");
  gold.addColorStop(.38, "#ffeac0");
  gold.addColorStop(.68, "#d4a96b");
  gold.addColorStop(1, "#ffdf9e");
  c.textAlign = "center";
  c.font = "bold 345px Georgia, serif";
  c.shadowColor = "#000";
  c.shadowOffsetY = 5;
  c.fillStyle = lettering === chipDefaults.lettering ? gold : lettering;
  const size = Math.min(345, 345 * 864 / Math.max(c.measureText(initials).width, 1));
  c.font = "bold " + size + "px Georgia, serif";
  c.fillText(initials, 512, 440 + size * .325, 880);
  c.shadowOffsetY = 0;
  c.font = "44px monospace";
  c.fillStyle = lettering === chipDefaults.lettering ? "#e3d5b8" : lettering;
  c.fillText(subtitle, 512, 666, 880);
  c.fillStyle = lettering === chipDefaults.lettering ? "#a59f92" : lettering;
  c.font = "34px monospace";
  c.textAlign = "left";
  c.fillText(marking, 78, 930, 690);
  for (let x=0; x<14; x++) for (let y=0; y<14; y++) {
    if (!x || y===13 || (Math.cos(73*x+49*y) > 0)) c.fillRect(807+x*10,805+y*10,9,9);
  }
}

function leads(count: number) {
  const pieces = [];
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < count; i++) {
      const y = (i - (count - 1) / 2) * 3.08 / count;
      const pin = (x: number, z: number, length: number, angle = 0) =>
        new BoxGeometry(length, 1.68 / count, .033).rotateY(angle)
          .translate(x, y, z).rotateZ(side * Math.PI / 2);
      pieces.push(pin(1.823,.189,.203),pin(1.954,.105,.205,1.14),pin(2.08,.019,.21));
    }
  }
  const result = mergeGeometries(pieces);
  pieces.forEach(piece => piece.dispose());
  return result;
}

function diePattern(c: CanvasRenderingContext2D) {
  c.fillStyle = "#26232a";
  c.fillRect(0,0,1024,1024);
  const colors = ["#778889","#d89e65","#958e8b","#63747c","#bc9f82"];
  for (let x=0; x<8; x++) for (let y=0; y<8; y++) {
    const color = colors[(x*13+y*7+x*y)%colors.length];
    c.fillStyle = color;
    for (let bit=0; bit<12; bit++) {
      c.fillRect(128*x+6,128*y+bit*10+4,114,6);
    }
    c.strokeStyle = color;
    c.lineWidth = 3;
    c.strokeRect(128*x,128*y,124,124);
  }
}

function wireBonds(count: number) {
  const wires = [];
  for (let side=0; side<4; side++) for (let i=0; i<count; i++) {
    const offset = (i - (count-1)/2)/count;
    const curve = new QuadraticBezierCurve3(
      new Vector3(.78,offset*1.56,.432),
      new Vector3(1.08,offset*2.1,.65),
      new Vector3(1.53,offset*3.08,.38),
    );
    wires.push(new TubeGeometry(curve,5,.009,4).rotateZ(side*Math.PI/2));
  }
  const merged = mergeGeometries(wires);
  wires.forEach(wire => wire.dispose());
  return merged;
}

type Props = { chip: Chip; compact: boolean; initials: string; lid: React.RefObject<Group | null> };

export function Microchip({ chip, compact, initials, lid }: Props) {
  const { face, lettering, subtitle, marking, metal } = chip;
  const draw = useCallback((c: CanvasRenderingContext2D) =>
    etch(c, initials, face, lettering, subtitle, marking), [initials, face, lettering, subtitle, marking]);
  const map = useTextureDrawing(compact ? 512 : 1024, draw);
  const die = useTextureDrawing(256, diePattern);
  const bonds = useMemo(() => wireBonds(compact ? 14 : 22), [compact]);
  const pins = useMemo(() => leads(compact ? 14 : 22), [compact]);
  return (
    <>
      <mesh geometry={pins}>
        <meshStandardMaterial color={metal === chipDefaults.metal ? "#ffe1af" : metal} metalness={.93} roughness={.22} />
      </mesh>
      <RoundedBox args={[3.55,3.55,.29]} radius={.07} smoothness={2} position-z={.18}>
        <meshStandardMaterial color={face === chipDefaults.face ? "#222226" : face} metalness={.54} roughness={.38} />
      </RoundedBox>
      <RoundedBox args={[3.49,3.49,.05]} radius={.022} smoothness={2} position-z={.325}>
        <meshStandardMaterial color={metal === chipDefaults.metal ? "#e9a049" : metal} metalness={.88} roughness={.21} />
      </RoundedBox>
      <mesh position-z={.36}>
        <boxGeometry args={[3.29,3.29,.04]} />
        <meshStandardMaterial color="#141817" />
      </mesh>
      <mesh position-z={.386}>
        <boxGeometry args={[1.82,1.82,.04]} />
        <meshStandardMaterial color={metal} metalness={.93} roughness={.3}/>
      </mesh>
      <mesh position-z={.431}>
        <planeGeometry args={[1.63,1.63]} />
        <meshBasicMaterial map={die} />
      </mesh>
      <mesh geometry={bonds}>
        <meshStandardMaterial color={metal === chipDefaults.metal ? "#f6bc58" : metal} metalness={.77} roughness={.24} />
      </mesh>
      <group ref={lid}>
        <RoundedBox args={[3.43,3.43,.19]} radius={.065} smoothness={2} position-z={.491}>
          <meshStandardMaterial color={face} metalness={.67} roughness={.28} />
        </RoundedBox>
        <RoundedBox args={[3.26,3.26,.07]} radius={.032} smoothness={2} position-z={.59}>
          <meshStandardMaterial color={metal} metalness={.86} roughness={.24} />
        </RoundedBox>
        <mesh position-z={.629}>
          <planeGeometry args={[3.17,3.17]} />
          <meshBasicMaterial map={map} />
        </mesh>
      </group>
    </>
  );
}
