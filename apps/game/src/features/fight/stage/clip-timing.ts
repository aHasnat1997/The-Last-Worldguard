import type { AnimationEvent } from "@The-Last-Worldguard/characters";

import { MOTION, STEPS_PER_SECOND, TIMING } from "../engine/constants";
import { HERO_KITS } from "../engine/hero-kits";
import { getLength, getMove } from "../engine/moves";
import type { Fighter, Mode } from "../engine/types";

import type { Clip, Key } from "./clip";
import { clamp } from "./numbers";

/**
 * What sets the pace of a state. The rules know how long "timed" ones last, the
 * speed upwards leads "flight", and "free" ones last until something else happens.
 */
export type Pace = "timed" | "flight" | "free";

/** The pace of every state. Animations that repeat keep their own. */
export const PACES: Readonly<Record<Mode, Pace>> = {
  stand: "free",
  walk: "free",
  retreat: "free",
  crouch: "free",
  jump: "flight",
  dash: "timed",
  backdash: "timed",
  attack: "timed",
  guard: "timed",
  hurt: "timed",
  launched: "flight",
  down: "free",
  rise: "timed",
  victory: "free",
};

/** Speed upwards at which a usual blow throws a fighter into the air. */
const THROWN_SPEED = 14;
/** A body falls during this many pictures before it touches the ground. */
const FALL_PICTURES = 4.9;
/** How close a falling body comes to the picture of the contact. */
const BEFORE_CONTACT = 0.3;
/** The first pictures of getting up only lie still. The rules leave no time for them. */
const RISE_FROM = 2;
/** How long a leap takes before the attack starts to hit. */
const LEAP_STEPS = 9;
/** Pictures between the highest moment of a leap and the impact. */
const LEAP_HOLD = 2;
/** The impact of a leap is held this long. */
const SLAM_STEPS = 8;

/**
 * Counts the steps before the age of an attack starts to run: during a super
 * move only its star moves.
 *
 * @param fighter - The fighter.
 * @returns The steps.
 */
export function getPrelude({ mode, moveId }: Fighter): number {
  return mode === "attack" && moveId === "super" ? TIMING.superFreeze : 0;
}

/**
 * Lines an attack up with the rules: its impact with the step in which the
 * attack starts to hit, and its end with the step in which the fighter is free.
 *
 * @param clip - The animation.
 * @param fighter - The fighter.
 * @returns The keys.
 */
function getAttackKeys({ frames, events }: Clip, fighter: Fighter): Key[] {
  const { heroId, moveId, landed, landedAt } = fighter;
  const last = frames.length - 1;
  if (!moveId) return [];
  const move = getMove(heroId, moveId);
  const findFrame = (type: AnimationEvent["type"]) =>
    events.find((event) => event.type === type)?.frame;
  const prelude = getPrelude(fighter);
  const start = prelude + move.startup;
  const end = start + move.active;
  const impact = findFrame("impact") ?? findFrame("projectile_spawn") ?? last;
  const attackEnd = findFrame("attack_end") ?? last;
  const finish = { step: prelude + getLength(move), frame: last };
  const leap = findFrame("leap");
  if (leap !== undefined) {
    // A leap crosses the arena and comes down when it connects, or at its end.
    const down = landed > 0 ? prelude + landedAt : end;
    const top = impact - LEAP_HOLD;
    return [
      { step: start - LEAP_STEPS, frame: leap },
      { step: start, frame: top },
      // The highest moment lasts until the way down starts.
      ...(landed > 0 ? [] : [{ step: down - LEAP_HOLD, frame: top + 0.5 }]),
      { step: down, frame: impact },
      { step: down + SLAM_STEPS, frame: attackEnd },
      finish,
    ];
  }
  const keys = [
    { step: start, frame: impact },
    { step: end, frame: attackEnd },
  ];
  const ground = findFrame("ground_contact");
  const { travel } = move;
  if (ground !== undefined && travel?.lift) {
    // Where the fighter is back on the ground, so the feet meet it in time.
    const step = travel.from + Math.ceil((2 * travel.lift) / MOTION.gravity);
    keys.push({ step: clamp(step, end + 1, finish.step - 1), frame: ground });
  }
  return [...keys, finish];
}

/**
 * Lines an animation up with a state whose length the rules know.
 *
 * @param clip - The animation.
 * @param fighter - The fighter.
 * @returns The keys.
 */
export function getKeys(clip: Clip, fighter: Fighter): Key[] {
  const { mode, age, stun } = fighter;
  const last = clip.frames.length - 1;
  switch (mode) {
    case "attack":
      return getAttackKeys(clip, fighter);
    case "dash":
      return [{ step: MOTION.dashSteps, frame: last }];
    case "backdash":
      return [{ step: MOTION.backdashSteps, frame: last }];
    case "rise":
      return [
        { step: 0, frame: RISE_FROM },
        { step: TIMING.rise, frame: last },
      ];
    default:
      return [{ step: age + stun, frame: last }];
  }
}

/**
 * Finds the picture in which a falling body touches the ground.
 *
 * @param clip - The animation.
 * @returns The picture.
 */
export function getContact({ events, frames }: Clip): number {
  return events.find(({ type }) => type === "ground_contact")?.frame ?? frames.length - 1;
}

/**
 * Finds the picture of a moment in the air. The speed upwards tells how much of
 * the flight is over, so the legs reach for the ground just before it comes.
 *
 * @param clip - The animation.
 * @param fighter - The fighter.
 * @returns The picture.
 */
export function getFlightFrame(clip: Clip, { mode, vy, heroId }: Fighter): number {
  const isThrown = mode === "launched";
  const top = isThrown ? THROWN_SPEED : HERO_KITS[heroId].stats.jump;
  const share = clamp((top - vy) / (top * 2), 0, 1);
  if (!isThrown) return share * (clip.frames.length - 1);
  // Only the ground itself brings the picture of the contact, however fast the fall is.
  return getContact(clip) - BEFORE_CONTACT - (1 - share) * (FALL_PICTURES - BEFORE_CONTACT);
}

/**
 * Finds the picture of an animation that plays at its own speed.
 *
 * @param clip - The animation.
 * @param start - The first picture.
 * @param steps - Steps since then.
 * @returns The picture. Behind the end it breathes between the last pictures, if there are any.
 */
export function getFreeFrame({ frames, fps, repeatFrom }: Clip, start: number, steps: number): number {
  const last = frames.length - 1;
  const frame = start + (steps / STEPS_PER_SECOND) * fps;
  if (frame <= last || repeatFrom === undefined) return Math.min(frame, last);
  const length = last - repeatFrom;
  const way = (frame - last) % (length * 2);
  // Back and forth, so there is no jump between the last picture and the first.
  return last - (way < length ? way : length * 2 - way);
}
