import type { SourcePose } from "./source-clip";

/**
 * Arms for characters who strike with a weapon in the leading hand. The
 * reference strikes with empty fists, often with the rear one, so the chest
 * turns the other way here. Timing, legs and hips stay.
 */

/** What changes in some pictures of an animation. */
export type Changes = Readonly<Record<number, Partial<SourcePose>>>;

/** For `attack_combo_02`: pulls the weapon over the shoulder and cuts down and forwards. */
export const OVERHEAD_CUT: Changes = [
  {},
  { yaw: 0.62, b1: 10, b2: -104, a1: 116, a2: 8 },
  { yaw: 0.85, head: -2, b1: -62, b2: -142, a1: 104, a2: -10 },
  { yaw: 0.4, head: -10, b1: -34, b2: -62, bs: 1.08, a1: 116, a2: 10 },
  { yaw: -0.12, b1: 16, b2: 26, bs: 1.12, a1: 124, a2: 30 },
  { yaw: -0.14, b1: 26, b2: 38, bs: 1.06, a1: 126, a2: 34 },
  { yaw: -0.08, b1: 32, b2: 42, a1: 126, a2: 32 },
  { yaw: 0.05, b1: 38, b2: 24, a1: 125, a2: 26 },
  { yaw: 0.2, b1: 48, b2: -10, a1: 124, a2: 20 },
  { yaw: 0.35, b1: 57, b2: -44, a1: 124, a2: 16 },
];

/** For `uppercut`: swings the weapon from below up over the head. */
export const UPWARD_SWING: Changes = [
  {},
  { yaw: 0.6, b1: 82, b2: -4, a1: 120, a2: 0 },
  { yaw: 0.8, b1: 104, b2: 46, a1: 112, a2: -20 },
  { yaw: 0.8, b1: 108, b2: 52, a1: 110, a2: -22 },
  { yaw: 0.3, b1: 60, b2: 18, bs: 1.1, a1: 112, a2: 0 },
  { yaw: -0.1, b1: -38, b2: -66, bs: 1.14, a1: 118, a2: 26 },
  { yaw: -0.12, b1: -52, b2: -78, bs: 1.14, a1: 120, a2: 30 },
  { yaw: -0.1, b1: -56, b2: -82, bs: 1.06, a1: 120, a2: 30 },
  { yaw: 0, b1: -38, b2: -80, bs: 1.03, a1: 120, a2: 28 },
  { yaw: 0.15, b1: -14, b2: -76, a1: 120, a2: 25 },
  { yaw: 0.25, b1: 10, b2: -73, a1: 121, a2: 22 },
  { yaw: 0.35, b1: 36, b2: -69, a1: 122, a2: 18 },
  { yaw: 0.42, b1: 54, b2: -64, a1: 123, a2: 15 },
];

/** For `special_attack`: the empty hand gathers the power while the weapon is drawn back to thrust. */
export const DRAWN_THRUST: Changes = [
  {},
  { b1: 72, b2: -34 },
  { b1: 90, b2: -4 },
  { b1: 104, b2: 14 },
  { b1: 106, b2: 14 },
  { b1: 109, b2: 13 },
  { b1: 111, b2: 12 },
  { b1: 111, b2: 12 },
  { b1: 112, b2: 12 },
  { b1: 58, b2: 8 },
];

/**
 * For `knockdown`: the empty hand reaches behind to break the fall. Swinging
 * forwards, as in the reference, it would pass through the ground.
 */
export const BROKEN_FALL: Changes = {
  0: { a1: 104, a2: 60 },
  1: { a1: 114, a2: 104 },
  2: { a1: 132, a2: 136 },
  3: { a1: 148, a2: 156 },
  4: { a1: 158, a2: 170 },
  5: { a1: 164, a2: 178 },
  6: { a1: 172, a2: 186 },
  7: { a1: 178, a2: 190 },
  8: { a1: 180, a2: 192 },
  9: { a1: 174, a2: 182 },
};

/** For `death`: the same reach, later. */
export const LAST_FALL: Changes = {
  8: { a1: 96, a2: 88 },
  9: { a1: 126, a2: 134 },
  10: { a1: 146, a2: 160 },
  11: { a1: 160, a2: 176 },
  12: { a1: 172, a2: 186 },
  13: { a1: 178, a2: 190 },
  14: { a1: 176, a2: 186 },
  15: { a1: 172, a2: 180 },
  16: { a1: 170, a2: 176 },
  17: { a1: 170, a2: 174 },
};

/**
 * Adds the directions of the weapon to an animation.
 *
 * @param angles - The direction in each picture: 0 points forwards, 90 down and -90 up.
 * @param changes - What else changes.
 * @returns Both together.
 */
export function aim(angles: readonly number[], changes: Changes = {}): Changes {
  return Object.fromEntries(angles.map((weapon, index) => [index, { ...changes[index], weapon }]));
}
