import type { DrawnHero } from "../types";
import figure from "./assets/figure.webp";
import life from "./assets/life.webp";
import portrait from "./assets/portrait.webp";
import poseSheet from "./assets/frames.webp";
import smallSheet from "./assets/frames-small.webp";
import effectSheet from "./assets/effects.webp";
import effects from "./effects.json";
import frames from "./frames.json";

/** Gorath, the Magma Executioner of Agnis: a horned helm, armor of cracked lava and an axe as big as a door. */
export const gorath: DrawnHero<"gorath"> = {
  id: "gorath",
  pictures: { figure, portrait, life },
  chest: { x: 0.47, y: 0.32 },
  poses: { url: poseSheet, small: smallSheet, frames },
  effects: { url: effectSheet, frames: effects },
  size: 1,
  height: 370,
  hand: {
    x: 130,
    y: 235,
    at: { burst_load: { x: 88, y: 425 }, shot_load: { x: 124, y: 275 }, shot: { x: 160, y: 225 }, thrust: { x: 175, y: 240 } },
  },
  ring: "floor",
  projectileTilt: 0.45,
  colors: [0x5e1009, 0xff4d1c, 0xffe28a],
};
