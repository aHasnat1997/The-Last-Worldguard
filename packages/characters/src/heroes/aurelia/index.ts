import type { DrawnHero } from "../types";
import figure from "./assets/figure.webp";
import life from "./assets/life.webp";
import portrait from "./assets/portrait.webp";
import poseSheet from "./assets/frames.webp";
import smallSheet from "./assets/frames-small.webp";
import effectSheet from "./assets/effects.webp";
import effects from "./effects.json";
import frames from "./frames.json";

/** Aurelia, the light with no face: four wings, a white gown, and a sword of dawn. She floats. */
export const aurelia: DrawnHero<"aurelia"> = {
  id: "aurelia",
  pictures: { figure, portrait, life },
  chest: { x: 0.63, y: 0.3 },
  poses: { url: poseSheet, small: smallSheet, frames },
  effects: { url: effectSheet, frames: effects },
  size: 0.95,
  height: 410,
  hand: {
    x: 130,
    y: 270,
    at: {
      charge: { x: 85, y: 286 },
      burst_load: { x: 98, y: 415 },
      shot_load: { x: 86, y: 291 },
      shot: { x: 160, y: 274 },
      thrust: { x: 196, y: 292 },
    },
  },
  ring: "halo",
  projectileTilt: 0,
  colors: [0xb87a1e, 0xffd45c, 0xfffbe8],
};
