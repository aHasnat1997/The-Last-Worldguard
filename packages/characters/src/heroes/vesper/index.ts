import type { DrawnHero } from "../types";
import figure from "./assets/figure.webp";
import life from "./assets/life.webp";
import portrait from "./assets/portrait.webp";
import poseSheet from "./assets/frames.webp";
import smallSheet from "./assets/frames-small.webp";
import effectSheet from "./assets/effects.webp";
import effects from "./effects.json";
import frames from "./frames.json";

/** Sister Vesper, the last bell of Sanctum: a dark veil, a ring of small bells, and a hammer that is a bell itself. */
export const vesper: DrawnHero<"vesper"> = {
  id: "vesper",
  pictures: { figure, portrait, life },
  chest: { x: 0.53, y: 0.29 },
  poses: { url: poseSheet, small: smallSheet, frames },
  effects: { url: effectSheet, frames: effects },
  size: 0.87,
  height: 440,
  hand: {
    x: 150,
    y: 300,
    at: {
      charge: { x: 59, y: 358 },
      burst_load: { x: 170, y: 520 },
      shot_load: { x: 138, y: 314 },
      shot: { x: 140, y: 307 },
      thrust: { x: 190, y: 355 },
    },
  },
  ring: "halo",
  projectileTilt: 0,
  colors: [0xa8741f, 0xffe08a, 0xfffdf0],
};
