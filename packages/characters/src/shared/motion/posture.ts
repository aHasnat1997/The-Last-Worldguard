import type { AnimationName } from "../../types";
import type { Posture } from "./retarget";

/** The hips of the reference are this high in a crouch and when standing. */
const HIPS = { crouching: 100, standing: 145 };

/** How a character stands and holds the arms in every animation. */
export interface PostureSpec {
  /** Raises the hips by this much when standing, for characters who are drawn more upright. */
  lift: number;
  /** Where the rear arm hangs. It follows the reference only by the given share. */
  rearArm: { upper: number; fore: number; follow: number };
  /** In these animations the rear arm has something to do, or the ground is close. */
  busy: ReadonlySet<AnimationName>;
  /** The direction of the weapon wherever an animation does not say, like in `aim`. */
  weapon?: number;
}

/**
 * Creates the posture of a character.
 *
 * @param spec - What is special about it.
 * @returns The posture, for `createAnimations`.
 */
export function createPosture({ lift, rearArm, busy, weapon }: PostureSpec): Posture {
  const { upper, fore, follow } = rearArm;
  return (pose, name) => {
    const share = (pose.ph - HIPS.crouching) / (HIPS.standing - HIPS.crouching);
    const ph = pose.ph + lift * Math.min(1, Math.max(0, share));
    const raised = { ...pose, ph, ...(weapon !== undefined && { weapon: pose.weapon ?? weapon }) };
    if (busy.has(name)) return raised;
    return { ...raised, a1: upper + (pose.a1 - upper) * follow, a2: fore + (pose.a2 - fore) * follow };
  };
}
