import type { DrawnHero } from "../types";
import figure from "./assets/figure.webp";
import life from "./assets/life.webp";
import portrait from "./assets/portrait.webp";
import poseSheet from "./assets/frames.webp";
import smallSheet from "./assets/frames-small.webp";
import effectSheet from "./assets/effects.webp";
import effects from "./effects.json";
import frames from "./frames.json";

/** Timir, the knight without a face: black plate, a broken ring behind him, and a wheel of void in his hand. */
export const timir: DrawnHero<"timir"> = {
  id: "timir",
  pictures: { figure, portrait, life },
  chest: { x: 0.53, y: 0.3 },
  poses: { url: poseSheet, small: smallSheet, frames },
  effects: { url: effectSheet, frames: effects },
  size: 0.92,
  height: 425,
  hand: {
    x: 150,
    y: 200,
    at: {
      charge: { x: 46, y: 325 },
      burst_load: { x: 154, y: 454 },
      shot_load: { x: 165, y: 350 },
      shot: { x: 140, y: 281 },
      thrust: { x: 200, y: 332 },
    },
  },
  ring: "halo",
  projectileTilt: -0.3,
  colors: [0x1c0f5c, 0x7a3cff, 0xe9e0ff],
};
