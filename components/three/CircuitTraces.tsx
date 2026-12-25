import { chipDefaults, type Chip } from "@/config/chip";
import { useCallback, useMemo } from "react";
import { BoxGeometry, CylinderGeometry, type BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useTextureDrawing } from "./texture";
import { SignalWaves } from "./SignalWaves";

function drawBoard(c: CanvasRenderingContext2D, count: number, board: string, trace: string, glow: string, brightness: number) {
  c.fillStyle = board;
  c.fillRect(0,0,1024,1024);
  c.translate(512,512);
  c.scale(64,-64);
  c.lineJoin = "round";
  const circle = (x:number, y:number, r:number, color:string) => {
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fillStyle=color; c.fill();
  };
  for (let side=0; side<4; side++) {
    c.rotate(Math.PI / 2);
    for (let i=0; i<98; i++) {
      const y = (i - 49) * .126;
      const x = 2.6 + Math.abs(y) * .41 + Math.sin(i * 36) * .5;
      c.beginPath();
      c.moveTo(x,y);
      c.lineTo(5.3+Math.abs(y)*.29,y);
      c.lineTo(6.83+Math.abs(y)*.29,y+Math.sign(y)*1.53);
      c.lineTo(9,y+Math.sign(y)*1.53);
      c.strokeStyle = i%3 ? "#3a3631" : "#252727";
      c.lineWidth = .018;
      c.stroke();
      circle(x,y,.042,"#71573c");
      circle(x,y,.025,"#05070b");
    }
    for (let i=0;i<count;i++) {
      const y = (i-(count-1)/2)*3.08/count;
      const turn = 2.43 + (1.54-Math.abs(y))*.84;
      const reach = turn + Math.abs(y)*1.3;
      const end = 4.16 + (i*37%12)*.25;
      c.beginPath();
      c.moveTo(1.89,y);
      c.lineTo(turn,y);
      c.lineTo(reach,y*2.3);
      c.lineTo(end,y*2.3);
      c.lineTo(end+.81,y*2.3+Math.sign(y)*.81);
      c.lineTo(8,y*2.3+Math.sign(y)*.81);
      c.strokeStyle = "#090907";
      c.lineWidth = .083;
      c.stroke();
      const lit=brightness > 0 && (i+side)%5===1;
      c.strokeStyle = lit ? glow : trace !== chipDefaults.trace ? trace : ["#806242","#665139","#c38b4a","#524332"][i%4];
      c.globalAlpha=lit ? Math.min(1,brightness / 100) : 1;
      c.shadowColor=lit?glow:"transparent";
      c.shadowBlur=lit?brightness/10:0;
      c.lineWidth = lit ? .021 + brightness*.0001 : .023;
      c.stroke();
      c.shadowBlur=0;
      circle(end,y*2.3,.055,lit?glow:trace);
      c.globalAlpha=1;
      circle(end,y*2.3,.031,"#18130f");
      c.fillStyle="#d4bf9e";
      c.fillRect(1.975,y-.051,.27,.102);
    }
    c.strokeStyle="#85796a";
    c.lineWidth=.012;
    c.strokeRect(2.62,2.63,1.41,.65);
    c.fillStyle="#ccc3ae";
    c.font=".14px monospace";
    c.save();
    c.scale(1,-1);
    c.fillText("C"+(21+side*5),2.64,-3.36);
    c.fillText("R"+(52+side*7),3.75,1.89);
    c.fillText("U"+(14+side),2.02,1.89);
    c.restore();
    for(let j=0;j<10;j++) {
      circle(1.96+j*.145,2.22,.05,"#947049");
      circle(1.96+j*.145,2.22,.028,"#080907");
    }
  }
  const shade = c.createRadialGradient(.05,-.18,.7,.05,-.18,2.82);
  shade.addColorStop(0,"#000000");
  shade.addColorStop(.6,"#000000dc");
  shade.addColorStop(.87,"#441e001f");
  shade.addColorStop(1,"#00000000");
  c.fillStyle=shade;
  c.fillRect(-4,-4,8,8);
}

function components(compact: boolean) {
  const ceramic: BufferGeometry[] = [], solder: BufferGeometry[] = [], caps: BufferGeometry[] = [];
  for(let side=0; side<4; side++) {
    const angle=side*Math.PI/2;
    const resistor=(x:number, y:number, size:number) => {
      const box=(w:number,h:number,depth:number,dx:number) => new BoxGeometry(w*size,h*size,depth*size)
        .translate(x+dx*size,y,depth*size/2).rotateZ(angle);
      ceramic.push(box(.245,.165,.135,0));
      for(const sign of [-1,1]) solder.push(box(.083,.166,.14,sign*.153));
    };
    for(let j=0; j<(compact?3:5); j++) {
      resistor(2.8+j*.26,2.81,.52);
      resistor(2.8+j*.26,3.1,.52);
      resistor(3.12,-1.32+j*.25,.77);
      resistor(4.31,1.28+j*.29,1.02);
      if (!compact) resistor(3.95+j*.265,-2.86,.54);
    }
    for (let j=0; j<3; j++) {
      const plate=(radius:number, z:number, h:number) =>
        new CylinderGeometry(radius,radius,h,compact?12:24).rotateX(Math.PI/2)
          .translate(3.21+j*.64,1.88,z).rotateZ(angle);
      caps.push(plate(.236,.22,.418));
      solder.push(plate(.242,.428,.044),plate(.25,.035,.06));
    }
  }
  return [ceramic, solder, caps].map(parts => {
    const geometry = mergeGeometries(parts);
    parts.forEach(part => part.dispose());
    return geometry;
  });
}

export function CircuitTraces({ compact, chip }: { compact: boolean; chip: Chip }) {
  const { board, trace, glow, brightness } = chip;
  const draw = useCallback((ctx: CanvasRenderingContext2D) =>
    drawBoard(ctx,compact ? 14 : 22,board,trace,glow,brightness), [compact, board, trace, glow, brightness]);
  const texture = useTextureDrawing(compact ? 1024 : 2048, draw);
  const [ceramic, solder, caps] = useMemo(() => components(compact), [compact]);
  return (
    <>
      <mesh position-z={-.012}>
        <planeGeometry args={[36,36]} />
        <meshBasicMaterial color={board} />
      </mesh>
      <mesh>
        <planeGeometry args={[16,16]} />
        <meshBasicMaterial map={texture} />
      </mesh>
      <mesh geometry={ceramic}><meshStandardMaterial color="#272523" roughness={.65} /></mesh>
      <mesh geometry={solder}><meshStandardMaterial color="#cbc0ad" metalness={.89} roughness={.29} /></mesh>
      <mesh geometry={caps}><meshStandardMaterial color="#15191e" metalness={.6} roughness={.28} /></mesh>
      {chip.motion && chip.pulses && brightness > 0 && <SignalWaves chip={chip} compact={compact} />}
    </>
  );
}
