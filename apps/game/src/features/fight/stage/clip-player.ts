import type {
  AnimationDefinition,
  AnimationEvent,
  AnimationName,
} from "@The-Last-Worldguard/characters";

import { STEPS_PER_SECOND } from "../engine/constants";
import type { Fighter, Mode, Weight } from "../engine/types";

import { createClip, getFrameAt, getPassedEvents, sampleClip, type Clip } from "./clip";
import {
  FALL_CLIPS,
  getMoveClip,
  HURT_CLIPS,
  LOW_CLIPS,
  MODE_CLIPS,
  STAND_CLIPS,
} from "./clip-table";
import {
  getContact,
  getFlightFrame,
  getFreeFrame,
  getKeys,
  getPrelude,
  PACES,
} from "./clip-timing";
import type { Moment } from "./moment";
import { clamp } from "./numbers";
import type { Channels } from "./springs";

/** After a pause the picture returns to the time of the rules at this rate per step of delay. */
const CATCH_UP = 0.25;
const PACE = { min: 0.4, max: 1.8 };
/** Further apart than this, in steps, the picture follows the rules at once. */
const MAX_DRIFT = 5;
/** In the air the pose changes by no more than this many pictures in a step. */
const FLIGHT_PACE = 0.6;
/** Someone who holds still goes on breathing. The pace is in radians a step. */
const BREATH = { pace: 0.045, chest: 0.7, hips: 5 };

/** What an animation shows now. */
export interface ClipMoment {
  /** The animation. */
  name: AnimationName;
  /** The pose. */
  pose: Channels;
  /** Whether it has just started or jumped to another moment. */
  isNew: boolean;
  /** Whether it repeats. */
  isLoop: boolean;
  /** Whether a hit holds it still. */
  isHeld: boolean;
  /** What happened since the last picture. */
  events: readonly AnimationEvent[];
}

/** Plays the animations of one fighter. It reads the fight and never changes it. */
export interface ClipPlayer {
  /**
   * Moves on.
   *
   * @param fighter - The fighter.
   * @param moment - The moment.
   * @param distance - Units of the hero traveled forwards since the last picture.
   * @param body - The pose the body has now, so a walk starts with the right foot.
   * @returns The animation.
   */
  update: (
    fighter: Fighter,
    moment: Moment,
    distance: number,
    body: Channels,
  ) => ClipMoment;
  /** Holds the picture still for some seconds, as when a hit lands. */
  hold: (seconds: number) => void;
  /** Remembers a blow, whose reaction starts from the beginning. */
  hit: (weight: Weight) => void;
  /** Remembers that the feet have just touched the ground after a jump. */
  land: () => void;
}

/** An animation that is running. */
interface Run {
  /** Its name. */
  name: AnimationName;
  /** The animation. */
  clip: Clip;
  /** For a repeating one the picture, for others the steps since it started. */
  time: number;
  /** The state it belongs to. */
  mode: Mode;
  /** The picture it started with. */
  start: number;
  /** The last picture shown. Below 0 when it starts. */
  frame: number;
  /** Age of the fighter's state in the last picture. */
  age: number;
  /** Whether the attack had connected in the last picture. */
  hasLanded: boolean;
}

/**
 * Finds the picture that is closest to the pose now: for a walk by the feet, for
 * a crouch by the height, because a fighter may be low already.
 *
 * @param clip - The animation.
 * @param mode - The state.
 * @param body - The pose now.
 * @returns The picture.
 */
function findStart(clip: Clip, mode: Mode, body: Channels): number {
  const { frames, stride } = clip;
  if (mode === "down") return getContact(clip);
  if (!stride && mode !== "crouch") return 0;
  const gaps = frames.map((frame) =>
    stride
      ? Math.abs(frame.frontX - body.frontX) + Math.abs(frame.backX - body.backX)
      : Math.abs(frame.hipY - body.hipY),
  );
  return gaps.indexOf(Math.min(...gaps));
}

/**
 * Creates the player of one fighter's animations.
 *
 * @param animations - The animations of the fighter's character.
 * @returns The player.
 */
export function createClipPlayer(
  animations: Readonly<Record<AnimationName, AnimationDefinition>>,
): ClipPlayer {
  const clips = new Map<AnimationName, Clip>();
  let run: Run | null = null;
  let held = 0;
  let lastWeight: Weight = "light";
  let isStruckAgain = false;
  let isLanding = false;

  const choose = (
    { heroId, mode, moveId, isLow, health }: Fighter,
    isBeaten: boolean,
  ): AnimationName => {
    switch (mode) {
      case "attack":
        return moveId ? getMoveClip(heroId, moveId) : STAND_CLIPS.ready;
      case "stand":
        if (isBeaten) return STAND_CLIPS.beaten;
        return isLanding ? STAND_CLIPS.landing : STAND_CLIPS.ready;
      case "hurt":
        return isLow ? LOW_CLIPS.hurt : HURT_CLIPS[lastWeight];
      case "guard":
        return isLow ? LOW_CLIPS.guard : MODE_CLIPS.guard;
      case "launched":
      case "down":
        return health > 0 ? FALL_CLIPS.alive : FALL_CLIPS.beaten;
      default:
        return MODE_CLIPS[mode];
    }
  };
  const getClip = (name: AnimationName): Clip => {
    const clip = clips.get(name) ?? createClip(animations[name]);
    clips.set(name, clip);
    return clip;
  };
  // Follows the age of the fighter's state.
  const advance = (current: Run, fighter: Fighter, moment: Moment) => {
    const { steps, ahead, alone } = moment;
    // Pictures are drawn between the last step and this one, except when a hit stops both.
    const age = fighter.freeze > 0 ? fighter.age : Math.max(0, fighter.age - 1 + ahead);
    const now = alone > 0 ? alone : getPrelude(fighter) + age;
    // A hit is always shown with the picture of the impact, even when a slow picture skipped it.
    if (current.frame < 0 || (fighter.freeze > 0 && current.time < now)) {
      current.time = now;
      return;
    }
    const lead = current.time + steps - now;
    const pace = clamp(1 - lead * CATCH_UP, PACE.min, PACE.max);
    current.time = Math.abs(lead) > MAX_DRIFT ? now : current.time + steps * pace;
  };
  const getFrame = (current: Run, fighter: Fighter, moment: Moment, distance: number): number => {
    const { clip, frame, start } = current;
    const { steps } = moment;
    if (clip.loop) {
      // By distance when the feet have to stay in place, otherwise by time.
      current.time += clip.stride
        ? (distance / clip.stride) * clip.frames.length
        : (steps / STEPS_PER_SECOND) * clip.fps;
      return current.time;
    }
    switch (PACES[fighter.mode]) {
      case "flight": {
        const goal = getFlightFrame(clip, fighter);
        // Never backwards, even when another hit lifts the body again.
        return frame < 0 ? goal : clamp(goal, frame, frame + FLIGHT_PACE * steps);
      }
      case "free":
        current.time += steps;
        return getFreeFrame(clip, start, current.time);
      case "timed":
        advance(current, fighter, moment);
        return getFrameAt(getKeys(clip, fighter), current.time);
    }
  };

  return {
    hold: (seconds) => {
      held = seconds * STEPS_PER_SECOND;
    },
    hit: (weight) => {
      lastWeight = weight;
      isStruckAgain = true;
    },
    land: () => {
      isLanding = true;
    },
    update: (fighter, moment, distance, body) => {
      const { mode } = fighter;
      if (mode !== "stand") isLanding = false;
      const name = choose(fighter, moment.isBeaten);
      const isHeld = held > 0;
      const left = Math.max(0, moment.steps - held);
      held = Math.max(0, held - moment.steps);
      // A body in the air falls on when it is hit again, and the ground only ends the fall.
      const isFalling = mode === "launched" || mode === "down";
      const isRestart = !isFalling && (isStruckAgain || (run !== null && fighter.age < run.age));
      const isNew = run?.name !== name || (isRestart && !run.clip.loop);
      isStruckAgain = false;
      if (isNew || !run) {
        const clip = getClip(name);
        const start = findStart(clip, mode, body);
        const time = clip.loop ? start : 0;
        run = { name, clip, mode, start, time, frame: -1, age: 0, hasLanded: false };
      }
      let isHurried = false;
      if (run.mode !== mode) {
        // Fallen: the same animation goes on from the ground.
        const start = getContact(run.clip);
        isHurried = start - run.frame > 1;
        run = { ...run, mode, start, time: 0 };
      }
      const hasLanded = fighter.mode === "attack" && fighter.landed > 0;
      const comesDown =
        hasLanded && !run.hasLanded && run.clip.events.some(({ type }) => type === "leap");
      run.hasLanded = hasLanded;
      const { clip } = run;
      const frame = getFrame(run, fighter, { ...moment, steps: left }, distance);
      run.age = fighter.age;
      const events = clip.loop ? [] : getPassedEvents(clip.events, run.frame, frame);
      run.frame = Math.max(run.frame, frame);
      const pose = sampleClip(clip, frame);
      const last = clip.frames.length - 1;
      if (name === STAND_CLIPS.landing && frame >= last) isLanding = false;
      if (mode === "crouch" && frame >= last) {
        const still = run.time - ((last - run.start) / clip.fps) * STEPS_PER_SECOND;
        const breath = Math.sin(still * BREATH.pace);
        pose.breath += breath * BREATH.chest;
        pose.hipY -= breath * BREATH.hips;
      }
      const isJump = isNew || comesDown || isHurried;
      return { name, pose, isNew: isJump, isLoop: clip.loop, isHeld, events };
    },
  };
}
