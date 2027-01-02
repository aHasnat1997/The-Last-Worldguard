import type { FightLink } from "@/lib/online/fight-link";
import type { Side } from "@/types/hero";

import { STEPS_PER_SECOND } from "./constants";
import { NO_CONTROLS } from "./input";
import { stepMatch, type Match } from "./match";
import { decodeControls, encodeControls, getChecksum, type StepControls } from "./messages";
import { nameEvent, restoreSnapshot, takeSnapshot, type Snapshot } from "./snapshot";
import type { Controls, FightEvent } from "./types";

const STEP_MS = 1000 / STEPS_PER_SECOND;
/**
 * Steps between a press and its effect. A few of them hide small corrections,
 * and nobody feels them. `share` is the part of the way to the server and back.
 */
const DELAY = { min: 2, max: 4, share: 0.2 } as const;
/** So many steps are guessed at most. Then the fight waits, or too much would jump. */
const MAX_GUESSED = 30;
/** Both sides compare their fights this often. */
const CHECK_STEPS = 120;
/** Whoever is ahead by this many steps waits for a moment, and then not again for some steps. */
const LEAD = { allowed: 1, pause: 10, large: 5, shortPause: 3 } as const;
/** An event that a correction has moved by at most this many steps was already shown. */
const MOVED_STEPS = 15;
/** The start of a movement that is found out later than this is over, and no longer shown. */
const LATE_STEPS = 8;
/** What is only worth showing in its moment. Hits are always shown, however late. */
const FLEETING: readonly FightEvent["type"][] = ["swing", "jump", "land", "dash", "leap"];

/** What {@link createRollback} needs. */
export interface RollbackOptions {
  /** The fight. Corrections change it. */
  match: Match;
  /** Where the player stands. */
  side: Side;
  /** Milliseconds from here to the server and back. */
  latency: number;
  /** What the other device has sent so far. */
  link: FightLink;
  /** Reads what the player holds now. */
  sample: () => Controls;
  /** Sends what the player holds in the next steps, and how far this device is ahead. */
  sendSteps: (steps: number[], ahead: number) => void;
  /** Sends the checksum of a step. */
  sendCheck: (step: number, sum: number) => void;
  /** Called once when both devices show different fights. */
  onBroken: () => void;
}

/** Keeps the fights on two devices equal, without waiting for each other. */
export interface Rollback {
  /**
   * Corrects the past with what has arrived, and reads what both hold in the
   * next step. Null when this device has to wait for a moment.
   */
  read: () => StepControls | null;
  /**
   * Ends a step.
   *
   * @param events - What happened in it.
   * @returns What to show: also what a correction has found out, and nothing twice.
   */
  settle: (events: readonly FightEvent[]) => FightEvent[];
}

/** Something that was shown, and when it happened. */
interface Shown {
  /** Its name. */
  name: string;
  /** The step. */
  step: number;
}

/**
 * Lets two devices play the same fight over a slow connection. The player's
 * own presses count almost at once. What the opponent does is guessed: they go
 * on holding what they held last. When the truth arrives and is different, the
 * fight goes back to that step and calculates everything since then again, in
 * the same picture. This only works because the rules have no chance in them.
 *
 * @param options - See {@link RollbackOptions}.
 * @returns The connected fight, at the first step.
 */
export function createRollback(options: RollbackOptions): Rollback {
  const { match, side, latency, link, sample, sendSteps, sendCheck, onBroken } = options;
  const delay = Math.min(DELAY.max, Math.max(DELAY.min, Math.ceil((latency / STEP_MS) * DELAY.share)));
  const own: Controls[] = [];
  /** What was taken for the opponent's controls in each step, as sent. */
  const taken: number[] = [];
  /** The moment before each step that can still be corrected. */
  const moments = new Map<number, Snapshot>();
  const sums = new Map<number, number>();
  let shown: Shown[] = [];
  /** Shown before a correction, and not yet found again. */
  let claimed: Shown[] = [];
  let late: FightEvent[] = [];
  let step = 0;
  /** Everything before this step is the truth. */
  let sure = 0;
  let nextCheck = CHECK_STEPS;
  let pausedAt = 0;
  let isBroken = false;

  /**
   * Finds what both hold in a step.
   *
   * @param at - The step.
   * @returns The controls. Those of the opponent may be a guess.
   */
  const getControls = (at: number): StepControls => {
    const mine = own[at] ?? NO_CONTROLS;
    const bits = link.steps[at] ?? link.steps.at(-1) ?? 0;
    taken[at] = bits;
    const theirs = decodeControls(bits);
    return side === "left" ? { left: mine, right: theirs } : { left: theirs, right: mine };
  };

  /**
   * Keeps the events of a step that were not shown before a correction.
   *
   * @param events - What happened.
   * @param at - The step.
   * @returns What is new.
   */
  const pickNew = (events: readonly FightEvent[], at: number): FightEvent[] =>
    events.filter((event) => {
      const name = nameEvent(event);
      const index = claimed.findIndex(
        (before) => before.name === name && Math.abs(before.step - at) <= MOVED_STEPS,
      );
      if (index >= 0) claimed.splice(index, 1);
      shown.push({ name, step: at });
      return index < 0;
    });

  /** Replaces wrong guesses by what has arrived. */
  const correct = () => {
    const known = Math.min(step, link.steps.length);
    let wrong = sure;
    while (wrong < known && taken[wrong] === link.steps[wrong]) wrong += 1;
    sure = known;
    const moment = moments.get(wrong);
    if (wrong >= known || !moment) return;

    restoreSnapshot(match, moment);
    claimed.push(...shown.filter((event) => event.step >= wrong));
    shown = shown.filter((event) => event.step < wrong);
    for (let at = wrong; at < step; at += 1) {
      moments.set(at, takeSnapshot(match));
      const { left, right } = getControls(at);
      const isOld = step - at > LATE_STEPS;
      const news = pickNew(stepMatch(match, left, right), at);
      late.push(...news.filter(({ type }) => !isOld || !FLEETING.includes(type)));
    }
  };

  /** Compares both fights at a step that nothing can change any more. */
  const compare = () => {
    const moment = nextCheck < step ? moments.get(nextCheck) : undefined;
    if (moment && sure >= nextCheck) {
      const sum = getChecksum(moment);
      sums.set(nextCheck, sum);
      sendCheck(nextCheck, sum);
      nextCheck += CHECK_STEPS;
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
  };

  /** Forgets what can no longer change. */
  const forget = () => {
    for (const at of moments.keys()) if (at < Math.min(sure, nextCheck)) moments.delete(at);
    shown = shown.filter((event) => event.step >= sure);
    claimed = claimed.filter((event) => step - event.step <= MAX_GUESSED + MOVED_STEPS);
  };

  /**
   * Tells how far this device seems to be ahead. The way of the messages makes
   * both sides seem ahead, so only the difference between them counts.
   *
   * @returns The steps.
   */
  const getAhead = () => step - delay - link.steps.length;

  return {
    read: () => {
      if (!link.hasStarted) return null;
      correct();
      compare();
      forget();
      if (step - link.steps.length >= MAX_GUESSED) return null;
      const lead = (getAhead() - link.ahead) / 2;
      const pause = lead > LEAD.large ? LEAD.shortPause : LEAD.pause;
      if (lead > LEAD.allowed && link.steps.length > 0 && step - pausedAt >= pause) {
        pausedAt = step;
        return null;
      }

      const news: number[] = [];
      while (own.length <= step + delay) {
        // The fight has not even been announced in its first steps.
        const controls = own.length < delay ? NO_CONTROLS : sample();
        own.push(controls);
        news.push(encodeControls(controls));
      }
      sendSteps(news, getAhead());
      moments.set(step, takeSnapshot(match));
      return getControls(step);
    },
    settle: (events) => {
      const news = [...late, ...pickNew(events, step)];
      late = [];
      step += 1;
      return news;
    },
  };
}
