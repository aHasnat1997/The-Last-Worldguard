import type { DrawnHero } from "../types";
import figure from "./assets/figure.webp";
import life from "./assets/life.webp";
import portrait from "./assets/portrait.webp";
import poseSheet from "./assets/frames.webp";
import smallSheet from "./assets/frames-small.webp";
import effectSheet from "./assets/effects.webp";
import effects from "./effects.json";
import frames from "./frames.json";

/** Kallista, the storm with a spear: a lightning bolt for a crest, a bronze shield, and a very long reach. */
export const kallista: DrawnHero<"kallista"> = {
  id: "kallista",
  pictures: { figure, portrait, life },
  chest: { x: 0.54, y: 0.35 },
  poses: { url: poseSheet, small: smallSheet, frames },
  effects: { url: effectSheet, frames: effects },
  size: 0.92,
  height: 425,
  hand: {
    x: 150,
    y: 280,
    at: {
      charge: { x: 62, y: 279 },
      burst_load: { x: 49, y: 585 },
      shot_load: { x: 148, y: 431 },
      shot: { x: 210, y: 330 },
      thrust: { x: 260, y: 332 },
    },
  },
  ring: "floor",
  projectileTilt: 0,
  colors: [0xb06a10, 0xffd21f, 0xfffbd0],
};
