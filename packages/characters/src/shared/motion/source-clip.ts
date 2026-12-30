import type { AnimationDefinition } from "../../types";

/**
 * A pose of the reference fighter, as in `poses.json`. Angles are in degrees,
 * clockwise: 0 points forwards and 90 down. "a" and "n" are the arm and foot
 * nearer the viewer, which are the rear ones; "b" and "f" are the leading ones.
 */
export interface SourcePose {
  /** Hips, forwards. */
  px: number;
  /** Hips, above the ground. */
  ph: number;
  /** Lean of the upper body. */
  lean: number;
  /** Extra bend of the chest. */
  cu: number;
  /** Height of the upper body, compared with normal. */
  st: number;
  /** Turn of the chest in radians: 0 faces the viewer. */
  yaw: number;
  /** Shoulders, downwards. */
  shr: number;
  /** Head, compared with the chest. */
  head: number;
  /** Rear upper arm. */
  a1: number;
  /** Rear forearm. */
  a2: number;
  /** Length of the rear forearm, compared with normal. */
  as: number;
  /** Leading upper arm. */
  b1: number;
  /** Leading forearm. */
  b2: number;
  /** Length of the leading forearm, compared with normal. */
  bs: number;
  /** Rear foot, forwards. */
  nx: number;
  /** Rear foot, above the ground. */
  ny: number;
  /** Rear foot: positive lifts the heel, negative the toes. */
  na: number;
  /** Leading foot, forwards. */
  fx: number;
  /** Leading foot, above the ground. */
  fy: number;
  /** Leading foot: positive lifts the heel, negative the toes. */
  fa: number;
  /** The weapon. It follows the leading forearm when this is missing. */
  weapon?: number;
}

/** An animation of the reference fighter. */
export interface SourceClip extends Omit<AnimationDefinition, "frames"> {
  /** The poses, in order. */
  frames: readonly SourcePose[];
}
