import type { EffectColors } from "../../shared/effects/cues";
import { createPoleMoves } from "../../shared/motion/pole-moves";
import type { Adaptations } from "../../shared/motion/retarget";
import type { SourcePose } from "../../shared/motion/source-clip";
import { aim, BROKEN_FALL, LAST_FALL, type Changes } from "../../shared/motion/weapon-moves";

/** Holds the staff upright with both hands. */
const GUARD: Partial<SourcePose> = { b1: 30, b2: -46, a1: 40, a2: -40 };
/** Hangs on the staff that stands on the ground. */
const LEAN_ON_STAFF: Partial<SourcePose> = { b1: 26, b2: -34 };

/**
 * Bends the head of a lying body forwards, so the long feathers spread on the
 * ground instead of in it.
 *
 * @param changes - What else changes.
 * @param contact - The picture that touches the ground.
 * @param count - How many pictures the animation has.
 * @returns Both together.
 */
function liftFeathers(changes: Changes, contact: number, count: number): Changes {
  const pictures = Array.from({ length: count - contact }, (_, index) => contact + index);
  return {
    ...changes,
    ...Object.fromEntries(pictures.map((index) => [index, { ...changes[index], head: 44 }])),
  };
}

/**
 * What differs from the shared animations, picture by picture. Surjo strikes
 * with the sun end of his staff and stands on the other end. The staff always
 * leans forwards when the hand is low, so it never jumps from one side to the
 * other.
 */
export const adaptations: Adaptations = {
  ...createPoleMoves({ standing: -86, crouching: -56 }),
  idle: aim([-86, -85.6, -85, -84.4, -84, -84, -84.4, -85, -85.6, -86, -86.3, -86.3]),
  walk_forward: aim([-80, -80, -81, -83, -85, -86, -86, -86, -85, -84, -82, -81]),
  walk_backward: aim([-85, -84, -83, -82, -81, -80, -80, -81, -82, -83, -84, -85]),
  crouch: aim([-86, -76, -64, -58, -56]),
  landing: aim([-70, -46, -46, -58, -80]),
  dash: aim([-86, -50, -38, -36, -36, -46, -80]),
  backdash: aim([-80, -72, -80, -82, -82, -72, -80, -86]),
  attack_combo_03: aim([-86, -86, -84, -80, -76, -74, -74, -74, -76, -78, -80, -82, -85]),
  attack_high_kick: aim([-86, -84, -80, -74, -68, -68, -68, -70, -74, -78, -82, -86]),
  attack_throw: aim([-86, -84, -82, -78, -76, -74, -72, -72, -74, -78, -82, -86]),
  attack_rising: aim([-86, -24, -50, -84, -88, -88, -88, -88, -58, -70, -80, -86]),
  crouch_kick: aim([-56, -57, -58, -58, -58, -58, -57, -56]),
  crouch_sweep: aim([-56, -46, -40, -44, -48, -48, -48, -50, -52, -54, -56]),
  block_reaction: aim([-84, -82, -82, -82, -82, -84], [GUARD, GUARD, GUARD, GUARD, GUARD, GUARD]),
  crouch_block: aim([-64, -62, -62, -62, -60, -58], [GUARD, GUARD, GUARD, GUARD, GUARD, GUARD]),
  crouch_hit: aim([-60, -72, -74, -66, -56, -56, -56, -56]),
  // Pushes himself up with a flat arm, because the ground is close.
  get_up: {
    1: { a1: 168, a2: 170 },
    2: { a1: 166, a2: 160 },
    3: { a1: 156, a2: 142 },
    4: { a1: 142, a2: 120 },
  },
  knockdown: liftFeathers(BROKEN_FALL, 6, 12),
  death: liftFeathers(LAST_FALL, 12, 18),
  victory: aim([-86, -58, -14, -4, -36, -76, -88, -90, -90, -90, -90, -90, -90]),
  defeat: aim(
    [-86, -84, -80, -76, -70, -66, -62, -60, -60, -60, -60, -60],
    Array.from({ length: 12 }, (_, index) => (index < 2 ? {} : LEAN_ON_STAFF)),
  ),
};

/** A golden sun with the green of his staff at the edge. */
export const colors: EffectColors = [0x1f5a50, 0xf0b63c, 0xfff6c4];
