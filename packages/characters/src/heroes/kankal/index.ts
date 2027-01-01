import type { DrawnHero } from "../types";
import figure from "./assets/figure.webp";
import life from "./assets/life.webp";
import portrait from "./assets/portrait.webp";
import poseSheet from "./assets/frames.webp";
import smallSheet from "./assets/frames-small.webp";
import effectSheet from "./assets/effects.webp";
import effects from "./effects.json";
import frames from "./frames.json";

/** Kankal, the king who would not stay buried: bones of beasts, a red cloak, and a sword with a sun in it. */
export const kankal: DrawnHero<"kankal"> = {
  id: "kankal",
  pictures: { figure, portrait, life },
  chest: { x: 0.5, y: 0.3 },
  poses: { url: poseSheet, small: smallSheet, frames },
  effects: { url: effectSheet, frames: effects },
  size: 0.93,
  height: 430,
  hand: {
    x: 150,
    y: 240,
    at: {
      charge: { x: 147, y: 155 },
      burst_load: { x: 88, y: 487 },
      shot_load: { x: 135, y: 300 },
      shot: { x: 190, y: 232 },
      thrust: { x: 222, y: 358 },
    },
  },
  ring: "halo",
  projectileTilt: 0,
  colors: [0x7a1c08, 0xff7a1c, 0xffe9a8],
};
