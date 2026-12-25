import type { Site } from "@/types/site";

export type Chip = NonNullable<Site["chip"]>;
export const chipDefaults: Chip = {
  text: "", subtitle: "V L S I   /   R T L", marking: "ECE  •  QFP",
  face: "#323234", metal: "#e2b578", lettering: "#efc081",
  board: "#141719", trace: "#806242", glow: "#ffb042",
  brightness: 100, speed: 100, tilt: 100, lift: 100,
  motion: true, pulses: true, continuous: false,
};

export type Placement = NonNullable<Site["chipPlacement"]>["desktop"];
export const neutral: Placement = { size: 100, x: 0, y: 0, rotation: 0, pitch: 0, yaw: 0 };
export const defaultPlacement = { desktop: neutral, mobile: neutral };
