import type { Chip, Placement } from "@/config/chip";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { CanvasTexture, EquirectangularReflectionMapping, MathUtils, SRGBColorSpace, type Group } from "three";
import { Microchip } from "./Microchip";
import { CircuitTraces } from "./CircuitTraces";

type Props = {
  chip: Chip;
  pose: Placement;
  active: boolean;
  pointer: React.RefObject<{ x: number; y: number } | null>;
  initials: string;
  onReady: () => void;
  onLost: () => void;
};

function Studio() {
  const env = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#171414";
    ctx.fillRect(0,0,512,256);
    ctx.fillStyle = "#ffe8c8";
    ctx.fillRect(15,25,119,115);
    ctx.fillRect(335,30,14,180);
    ctx.fillStyle = "#e5f1ff";
    ctx.fillRect(183,62,76,110);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0,4,512,32);
    ctx.fillRect(410,92,102,16);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.mapping = EquirectangularReflectionMapping;
    return map;
  }, []);
  useEffect(() => () => env.dispose(), [env]);
  return <primitive object={env} attach="environment" />;
}

function Assembly({ active, pointer, initials, chip, pose }: Pick<Props, "pose" | "chip" | "active" | "pointer" | "initials">) {
  const pitch = -.81 + MathUtils.degToRad(pose.pitch);
  const yaw = MathUtils.degToRad(pose.yaw);
  const roll = -.53 - MathUtils.degToRad(pose.rotation);
  const root = useRef<Group>(null);
  const lid = useRef<Group>(null);
  const target = useRef({ x: 0, y: 0, scroll: 0, lift: 0 });
  const canvas = useThree(s => s.gl.domElement);
  const invalidate = useThree(s => s.invalidate);
  const width = useThree(s => s.viewport.width);
  const compact = useThree(s => s.size.width < 650);

  useEffect(() => {
    if (!active) return;
    const update = () => {
      const position = pointer.current;
      const rect = canvas.getBoundingClientRect();
      const x = position ? (position.x - rect.left) / rect.width - .5 : 0;
      const y = position ? (position.y - rect.top) / rect.height - .5 : 0;
      const distance = Math.hypot(x, 1.2 * y);
      // Blend across the chip's edge so the lid doesn't jump on hover.
      target.current = {
        x: MathUtils.clamp(x, -.65, .65),
        y: MathUtils.clamp(y, -.5, .5),
        scroll: Math.min(1, window.scrollY / innerHeight),
        lift: position ? 1 - MathUtils.smoothstep(distance, .12, .27) : 0,
      };
      invalidate();
    };
    const move = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY };
      update();
    };
    const reset = () => { pointer.current = null; update(); };
    update();
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("blur", reset);
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("blur", reset);
      document.documentElement.removeEventListener("pointerleave", reset);
    };
  }, [active, canvas, invalidate, pointer]);

  useFrame((_, dt) => {
    if (!active || !root.current || !lid.current) return;
    if (!chip.motion) {
      root.current.rotation.set(pitch,yaw,roll);
      root.current.position.y = -.29;
      lid.current.position.z = 0;
      return;
    }
    const { x, y, scroll } = target.current;
    const tilt = chip.tilt / 100;
    const lift = target.current.lift * chip.lift / 100;
    const { rotation, position } = root.current;
    let moving = false;
    const ease = (value: number, goal: number) => {
      if (Math.abs(value - goal) < .0005) return goal;
      moving = true;
      return MathUtils.damp(value, goal, 8 * chip.speed / 100, Math.min(dt, .05));
    };
    rotation.x = ease(rotation.x, pitch + (y * .28 - scroll * .13) * tilt - lift * .15);
    rotation.z = ease(rotation.z, roll + (x * .42 + scroll * .21) * tilt);
    position.y = ease(position.y, -.29 - .69 * lift);
    lid.current.position.z = ease(lid.current.position.z, 2.2 * lift);
    if (moving) invalidate();
  });

  return (
    <group scale={width / 9.55 * pose.size / 100}>
      <group ref={root} rotation={[pitch, yaw, roll]} position={[0, -0.29, 0]}>
        <CircuitTraces chip={chip} compact={compact} />
        <group position-z={.055}>
          <Microchip chip={chip} compact={compact} initials={initials} lid={lid} />
        </group>
      </group>
    </group>
  );
}

export default function ElectronicsScene({ active, pointer, initials, chip, pose, onReady, onLost }: Props) {
  const compact = window.matchMedia("(max-width: 767px)").matches;
  return (
    <Canvas orthographic camera={{ position: [0, 0, 14], zoom: 75, near: 0.1, far: 50 }}
      dpr={[1, compact ? 1.25 : 1.5]} gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      frameloop={active ? "demand" : "never"}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
        onReady();
      }}>
      <Studio />
      <ambientLight intensity={.38} />
      <directionalLight position={[-4, 5, 6]} intensity={3.7} color="#ffecd7" />
      <directionalLight position={[4, -5, 1]} intensity={2.6} color={chip.glow} />
      <Assembly pose={pose} chip={chip} active={active} pointer={pointer} initials={initials} />
    </Canvas>
  );
}
