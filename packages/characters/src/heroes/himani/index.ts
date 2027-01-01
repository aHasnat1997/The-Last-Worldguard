import type { DrawnHero } from "../types";
import figure from "./assets/figure.webp";
import life from "./assets/life.webp";
import portrait from "./assets/portrait.webp";
import poseSheet from "./assets/frames.webp";
import smallSheet from "./assets/frames-small.webp";
import effectSheet from "./assets/effects.webp";
import effects from "./effects.json";
import frames from "./frames.json";

/** Himani, the winter that learned to walk: a crown of ice, a fur cloak, and a sword cut from a glacier. */
export const himani: DrawnHero<"himani"> = {
  id: "himani",
  pictures: { figure, portrait, life },
  chest: { x: 0.58, y: 0.3 },
  poses: { url: poseSheet, small: smallSheet, frames },
  effects: { url: effectSheet, frames: effects },
  size: 0.92,
  height: 410,
  hand: {
    x: 130,
    y: 250,
    at: {
      charge: { x: 26, y: 292 },
      burst_load: { x: 255, y: 529 },
      shot_load: { x: 142, y: 310 },
      shot: { x: 124, y: 278 },
      thrust: { x: 157, y: 309 },
    },
  },
  ring: "floor",
  projectileTilt: 0.35,
  colors: [0x1f5fa8, 0x5fd2ff, 0xf2fcff],
};
