import type { MoveId } from "../engine/types";

/** How a kind of hit feels. */
interface ImpactFeel {
  /** Seconds in which both fighters tremble. Only the picture stops, never the rules. */
  hitStop: number;
  /** Whole range of the shaking, in pixels on a stage that is 640 pixels high. */
  shake: number;
}

/** Every kind of hit. */
export const IMPACTS = {
  light: { hitStop: 0.06, shake: 5 },
  lightKick: { hitStop: 0.08, shake: 7 },
  cross: { hitStop: 0.08, shake: 7 },
  kick: { hitStop: 0.11, shake: 10 },
  uppercut: { hitStop: 0.13, shake: 12 },
  slam: { hitStop: 0.14, shake: 13 },
  special: { hitStop: 0.1, shake: 9 },
  ultimate: { hitStop: 0.2, shake: 26 },
} as const satisfies Record<string, ImpactFeel>;

/** Identifies one of the {@link IMPACTS}. */
export type ImpactKind = keyof typeof IMPACTS;

/** Seconds in which both fighters tremble after a blow that was guarded. */
export const GUARD_STOP = 0.05;

/** How the hits of each attack feel. */
export const MOVE_IMPACTS: Readonly<Record<MoveId, ImpactKind>> = {
  lightPunch: "light",
  heavyPunch: "cross",
  lightKick: "lightKick",
  heavyKick: "kick",
  crouchPunch: "light",
  uppercut: "uppercut",
  lowKick: "light",
  sweep: "kick",
  airPunch: "light",
  airKick: "kick",
  airSlam: "slam",
  throw: "kick",
  shot: "special",
  rising: "uppercut",
  rush: "special",
  super: "ultimate",
};
