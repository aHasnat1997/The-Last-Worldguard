import type { AnimationDefinition, AnimationEvent } from "@The-Last-Worldguard/characters";

import { clamp, mix } from "./numbers";
import { CHANNELS, toChannels, type Channels } from "./springs";

/** An animation whose poses are ready to be mixed. */
export interface Clip extends Omit<AnimationDefinition, "frames"> {
  /** The numbers of every pose, in order. */
  frames: readonly Channels[];
}

/**
 * Prepares an animation.
 *
 * @param animation - The animation.
 * @returns The animation with its poses as numbers.
 */
export function createClip({ frames, ...rest }: AnimationDefinition): Clip {
  return { ...rest, frames: frames.map(toChannels) };
}

/**
 * Finds the value on a smooth curve through the two middle ones of four values.
 *
 * @param values - The four values.
 * @param share - From 0 at the second to 1 at the third.
 * @returns The value.
 */
function curve([a, b, c, d]: readonly [number, number, number, number], share: number): number {
  const slope = (c - a) / 2;
  const next = (d - b) / 2;
  const square = share * share;
  const cube = square * share;
  return (
    (2 * cube - 3 * square + 1) * b +
    (cube - 2 * square + share) * slope +
    (3 * square - 2 * cube) * c +
    (cube - square) * next
  );
}

/**
 * Finds the pose at any moment, also between two pictures. Loops flow through
 * their poses. Strikes go straight from one to the next, so they stay sharp.
 *
 * @param clip - The animation.
 * @param frame - The moment, counted in pictures.
 * @returns The pose.
 */
export function sampleClip({ frames, loop }: Clip, frame: number): Channels {
  const count = frames.length;
  const place = loop ? frame - Math.floor(frame / count) * count : clamp(frame, 0, count - 1);
  const index = Math.floor(place);
  const share = place - index;
  const at = (offset: number): Channels => {
    const wanted = index + offset;
    const found = frames[loop ? (wanted + count) % count : clamp(wanted, 0, count - 1)];
    if (!found) throw new Error("An animation needs at least one picture.");
    return found;
  };
  const [before, from, to, after] = [at(-1), at(0), at(1), at(2)];
  const result = { ...from };
  for (const name of CHANNELS) {
    result[name] = loop
      ? curve([before[name], from[name], to[name], after[name]], share)
      : mix(from[name], to[name], share);
  }
  return result;
}

/**
 * Lists what happens between two moments, once each and in order.
 *
 * @param events - The events of the animation, in order.
 * @param last - The moment that was shown before. Below 0 when the animation starts.
 * @param now - The moment shown now.
 * @returns The events.
 */
export function getPassedEvents(
  events: readonly AnimationEvent[],
  last: number,
  now: number,
): AnimationEvent[] {
  return events.filter(({ frame }) => frame > last && frame <= now);
}

/** A moment of the rules, in steps, and the picture that belongs to it. */
export interface Key {
  /** Steps since the move started. */
  step: number;
  /** The picture. */
  frame: number;
}

/**
 * Finds the picture for a moment of the rules. The parts between two keys are
 * stretched separately, so an impact is always shown exactly when it counts.
 *
 * @param keys - The keys, in order.
 * @param step - The moment.
 * @returns The picture. It may be a fraction.
 */
export function getFrameAt(keys: readonly Key[], step: number): number {
  let from: Key = { step: 0, frame: 0 };
  for (const key of keys) {
    if (step < key.step) {
      return mix(from.frame, key.frame, (step - from.step) / (key.step - from.step));
    }
    from = key;
  }
  return from.frame;
}
