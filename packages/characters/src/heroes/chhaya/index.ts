import type { DrawnHero } from "../types";
import figure from "./assets/figure.webp";
import life from "./assets/life.webp";
import portrait from "./assets/portrait.webp";
import poseSheet from "./assets/frames.webp";
import smallSheet from "./assets/frames-small.webp";
import effectSheet from "./assets/effects.webp";
import effects from "./effects.json";
import frames from "./frames.json";

/** Chhaya, the hush between the stars: a veil, a crown shaped like the moon, and two sickles on one chain. She floats. */
export const chhaya: DrawnHero<"chhaya"> = {
  id: "chhaya",
  pictures: { figure, portrait, life },
  chest: { x: 0.57, y: 0.28 },
  poses: { url: poseSheet, small: smallSheet, frames },
  effects: { url: effectSheet, frames: effects },
  size: 0.8,
  height: 500,
  hand: {
    x: 110,
    y: 300,
    at: {
      charge: { x: 62, y: 338 },
      burst_load: { x: 212, y: 546 },
      shot_load: { x: 116, y: 353 },
      shot: { x: 140, y: 284 },
      thrust: { x: 110, y: 340 },
    },
  },
  ring: "halo",
  projectileTilt: 0.65,
  colors: [0x2a1458, 0x8a55ff, 0xf0e6ff],
};
