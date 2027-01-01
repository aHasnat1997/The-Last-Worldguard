import type { FightLink } from "@/lib/online/fight-link";
import type { Side } from "@/types/hero";

import { STEPS_PER_SECOND } from "./constants";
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
const STEP_MS = 1000 / STEPS_PER_SECOND;
/**
 * Steps between a press and its effect. The other side learns of the press in
 * the meantime. Below `min` small hiccups would show; above `max` it feels slow.
 */
const DELAY = { min: 2, max: 12, spare: 1 } as const;
/** The delay grows at most once in this many steps. */
const GROW_STEPS = 60;
/** Both sides compare their fights this often. */
const CHECK_STEPS = 120;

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

/** What {@link createLockstep} needs. */
export interface LockstepOptions {
  /** Where the player stands. */
  side: Side;
  /** Milliseconds from here to the server and back. */
  latency: number;
  /** What the other device has sent so far. */
  link: FightLink;
  /** Reads what the player holds now. */
  sample: () => Controls;
  /** Sends what the player holds in the next steps. */
  sendSteps: (steps: number[]) => void;
  /** Sends the checksum of a step. */
  sendCheck: (step: number, sum: number) => void;
  /** Called once when both devices show different fights. */
  onBroken: () => void;
}

/** Keeps two devices at the same step. */
export interface Lockstep {
  /** Reads what both hold in the next step, or null when the other side is not that far yet. */
  read: () => StepControls | null;
  /** Compares the fights. Call it after every step. */
  confirm: (match: Match) => void;
}

/**
 * Lets two devices run the same fight. The rules have no chance in them, so
 * the same controls always give the same fight, and only those are sent. What
 * the player presses counts a few steps later, on both devices.
 *
 * @param options - See {@link LockstepOptions}.
 * @returns The lockstep, at the first step.
 */
export function createLockstep(options: LockstepOptions): Lockstep {
  const { side, latency, link, sample, sendSteps, sendCheck, onBroken } = options;
  const own: Controls[] = [];
  const sums = new Map<number, number>();
  // Both delays together cover the way of both, so each side only covers its own.
  let delay = Math.min(DELAY.max, Math.max(DELAY.min, Math.ceil(latency / STEP_MS) + DELAY.spare));
  let step = 0;
  let grownAt = 0;
  let isWaiting = false;
  let isBroken = false;

  return {
    read: () => {
      if (!link.hasStarted) return null;
      const news: number[] = [];
      while (own.length <= step + delay) {
        const controls = sample();
        own.push(controls);
        news.push(encodeControls(controls));
      }
      if (news.length > 0) sendSteps(news);

      const mine = own[step];
      const theirs = link.steps[step];
      if (mine === undefined || theirs === undefined) {
        // Too little time for the way: from now on it gets a little more.
        if (!isWaiting && step - grownAt >= GROW_STEPS && delay < DELAY.max) {
          delay += 1;
          grownAt = step;
        }
        isWaiting = true;
        return null;
      }
      isWaiting = false;
      step += 1;
      const other = decodeControls(theirs);
      return side === "left" ? { left: mine, right: other } : { left: other, right: mine };
    },
    confirm: (match) => {
      if (step % CHECK_STEPS === 0) {
        const sum = getChecksum(match);
        sums.set(step, sum);
        sendCheck(step, sum);
      }
      for (const [at, sum] of sums) {
        const theirs = link.checks.get(at);
        if (theirs === undefined) continue;
        sums.delete(at);
        if (theirs !== sum && !isBroken) {
          isBroken = true;
          onBroken();
        }
      }
    },
  };
}
