import type { DrawnHero } from "../types";
import figure from "./assets/figure.webp";
import life from "./assets/life.webp";
import portrait from "./assets/portrait.webp";
import poseSheet from "./assets/frames.webp";
import smallSheet from "./assets/frames-small.webp";
import effectSheet from "./assets/effects.webp";
import effects from "./effects.json";
import frames from "./frames.json";

/** Orun, the First Shaman of Verdara: a feather crown, a mask of bone and gold, and a staff that holds a sun. */
export const orun: DrawnHero<"orun"> = {
  id: "orun",
  pictures: { figure, portrait, life },
  chest: { x: 0.46, y: 0.34 },
  poses: { url: poseSheet, small: smallSheet, frames },
  effects: { url: effectSheet, frames: effects },
  size: 0.76,
  height: 520,
  hand: {
    x: 150,
    y: 330,
    at: { charge: { x: 176, y: 418 }, shot_load: { x: 285, y: 350 }, shot: { x: 190, y: 400 }, thrust: { x: 200, y: 360 } },
  },
  ring: "floor",
  projectileTilt: 0.5,
  colors: [0x2c7a2f, 0xf0c040, 0xfff6c4],
};
