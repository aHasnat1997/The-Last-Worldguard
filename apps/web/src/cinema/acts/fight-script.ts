import type himaniSheet from "@/assets/fight/himani.json";

import type { Stop } from "../timeline";

/** The name of a drawing that both fighters have. */
export type FightPose = keyof (typeof himaniSheet)["frames"];

/** What one fighter does in the whole fight. All moments are shares of the scene. */
export interface FighterScript {
  /** When each drawing appears. */
  poses: readonly (readonly [moment: number, pose: FightPose])[];
  /** Where they are, from left to right. */
  x: readonly Stop[];
  /** How high they are. */
  y: readonly Stop[];
}

/** A hit: everything shakes, and light bursts out. */
export interface Hit {
  /** When it lands. */
  at: number;
  /** Where, from left to right. */
  x: number;
  /** Where, above the floor. */
  y: number;
  /** How hard it is, from 0 to 1. */
  force: number;
  /** Whose light it is. */
  by: "left" | "right";
}

/** While they walk towards each other, these drawings take turns. */
export const WALK: readonly FightPose[] = ["walk", "idle", "walk_far", "idle"];
/** When they stop walking. */
export const WALK_END = 0.14;

/** The fighter on the left. She wins. */
export const LEFT_SCRIPT: FighterScript = {
  poses: [
    [0.14, "stance"], [0.235, "guard"], [0.31, "stance"], [0.335, "high_load"], [0.355, "high_turn"],
    [0.37, "high_kick"], [0.41, "high_end"], [0.44, "stance"], [0.475, "shot_load"], [0.515, "shot"],
    [0.58, "stance"], [0.62, "guard"], [0.66, "flinch_hard"], [0.68, "thrown"], [0.705, "tumble"],
    [0.735, "kneel"], [0.785, "charge"], [0.835, "burst_load"], [0.86, "burst"], [0.915, "slam_end"],
    [0.935, "win_0"], [0.95, "win_2"], [0.965, "win_4"], [0.98, "win_7"],
  ],
  x: [[0, -3.9], [0.14, -1.35], [0.25, -1.35], [0.3, -1.9], [0.345, -1.5], [0.37, -0.95], [0.44, -1.3], [0.655, -1.3], [0.73, -2.9], [0.84, -2.7], [0.86, -1.7], [1, -1.3]],
  y: [[0.66, 0], [0.69, 0.75], [0.73, 0]],
};

/** The fighter on the right. */
export const RIGHT_SCRIPT: FighterScript = {
  poses: [
    [0.14, "stance"], [0.205, "dash"], [0.235, "cross_load"], [0.255, "cross_hit"], [0.295, "cross_end"],
    [0.33, "stance"], [0.37, "flinch_hard"], [0.41, "recoil"], [0.45, "stance"], [0.53, "guard"],
    [0.56, "flinch"], [0.585, "stance"], [0.6, "burst_load"], [0.62, "burst_leap"], [0.642, "burst_dive"],
    [0.66, "burst"], [0.705, "slam_end"], [0.74, "stance"], [0.86, "thrown"], [0.885, "tumble"],
    [0.91, "crash"], [0.94, "lying"],
  ],
  x: [[0, 3.9], [0.14, 1.45], [0.2, 1.4], [0.255, -0.05], [0.34, 0.45], [0.37, 0.4], [0.43, 1.4], [0.56, 1.5], [0.61, 1.1], [0.66, -0.35], [0.75, 0.3], [0.86, 0.3], [0.92, 2.6], [1, 2.6]],
  y: [[0.61, 0], [0.632, 1.5], [0.66, 0], [0.86, 0], [0.885, 1], [0.912, 0]],
};

/** Everything that lands. */
export const HITS: readonly Hit[] = [
  { at: 0.255, x: -0.75, y: 1.15, force: 0.5, by: "right" },
  { at: 0.37, x: 0.1, y: 1.35, force: 0.7, by: "left" },
  { at: 0.56, x: 1.15, y: 1.1, force: 0.6, by: "left" },
  { at: 0.66, x: -0.9, y: 0.8, force: 1, by: "right" },
  { at: 0.86, x: 0.1, y: 1, force: 1, by: "left" },
];

/** The spear of ice: when it leaves, when it lands, and its way. */
export const SHOT = { from: 0.518, to: 0.56, start: -0.35, end: 1.15, y: 1.12 } as const;
/** The great wave of ice at the end. */
export const ULTIMATE = { from: 0.86, to: 0.935, x: 0.75 } as const;

/**
 * Finds the drawing of a fighter at a moment.
 *
 * @param script - What the fighter does.
 * @param moment - The moment.
 * @returns The name of the drawing.
 */
export function getPose(script: FighterScript, moment: number): FightPose {
  if (moment < WALK_END) {
    // Steps follow the way they have gone, so they also walk backwards when the reader scrolls up.
    const step = Math.floor(Math.max(moment, 0) * 90);
    return WALK[step % WALK.length] ?? "idle";
  }
  return script.poses.findLast(([at]) => at <= moment)?.[1] ?? "stance";
}
