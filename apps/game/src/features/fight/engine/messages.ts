import { NO_CONTROLS } from "./input";
import type { Match } from "./match";
import type { Control, Controls } from "./types";

/** What both sides hold in one step. Without the right one the computer plays there. */
export interface StepControls {
  /** The left side. */
  left: Controls;
  /** The right side. */
  right?: Controls;
}

/** One bit for each. The order is part of what is sent, so never change it. */
const BITS: readonly Control[] = [
  "left",
  "right",
  "up",
  "down",
  "lightPunch",
  "heavyPunch",
  "lightKick",
  "heavyKick",
  "power",
  "super",
];

/**
 * Packs controls into a number.
 *
 * @param controls - What is held.
 * @returns One bit for each control.
 */
export function encodeControls(controls: Controls): number {
  return BITS.reduce((bits, control, index) => bits | (Number(controls[control]) << index), 0);
}

/**
 * Unpacks what {@link encodeControls} packed.
 *
 * @param bits - The number.
 * @returns The controls.
 */
export function decodeControls(bits: number): Controls {
  const controls: Record<Control, boolean> = { ...NO_CONTROLS };
  for (const [index, control] of BITS.entries()) controls[control] = (bits & (1 << index)) !== 0;
  return controls;
}

/**
 * Reduces a moment of the fight to a number that differs when anything important does.
 *
 * @param match - The fight.
 * @returns The number.
 */
export function getChecksum({ fighters: { left, right }, round, time, phase }: Match): number {
  const state = [left, right].map(({ x, y, health, power, mode, age }) => [x, y, health, power, mode, age]);
  let sum = 0;
  for (const letter of JSON.stringify([state, round, time, phase])) {
    sum = (Math.imul(sum, 31) + letter.charCodeAt(0)) | 0;
  }
  return sum;
}
