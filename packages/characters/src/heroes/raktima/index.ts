import type { DrawnHero } from "../types";
import figure from "./assets/figure.webp";
import life from "./assets/life.webp";
import portrait from "./assets/portrait.webp";
import poseSheet from "./assets/frames.webp";
import smallSheet from "./assets/frames-small.webp";
import effectSheet from "./assets/effects.webp";
import effects from "./effects.json";
import frames from "./frames.json";

/** Raktima, the queen of thorns: horns of red crystal, a dress of blades, and two whips that end in blood stone. */
export const raktima: DrawnHero<"raktima"> = {
  id: "raktima",
  pictures: { figure, portrait, life },
  chest: { x: 0.6, y: 0.27 },
  poses: { url: poseSheet, small: smallSheet, frames },
  effects: { url: effectSheet, frames: effects },
  size: 0.92,
  height: 415,
  hand: {
    x: 110,
    y: 260,
    at: {
      charge: { x: 10, y: 310 },
      burst_load: { x: 131, y: 480 },
      shot_load: { x: 122, y: 360 },
      shot: { x: 110, y: 310 },
      thrust: { x: 90, y: 300 },
    },
  },
  ring: "floor",
  projectileTilt: 0.45,
  colors: [0x4d0612, 0xff2f45, 0xffd0c4],
};
