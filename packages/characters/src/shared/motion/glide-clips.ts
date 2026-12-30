import type { AnimationName } from "../../types";
import { fillFrames } from "./keyframes";
import { AIR, FALLING, LOW, READY } from "./own-clips";
import type { SourceClip, SourcePose } from "./source-clip";

/** Pictures in one round of a loop. */
const ROUND = 24;

/**
 * Makes a movement that goes on forever.
 *
 * @param fps - Pictures in a second.
 * @param getPose - Finds the pose from a wave, which takes a delay in radians and goes from -1 to 1.
 * @returns The animation.
 */
function createLoop(
  fps: number,
  getPose: (wave: (delay: number) => number) => Partial<SourcePose>,
): SourceClip {
  const frames = Array.from({ length: ROUND }, (_, index) => ({
    ...READY,
    ...getPose((delay) => Math.sin((index / ROUND) * Math.PI * 2 - delay)),
  }));
  return { fps, loop: true, frames, events: [] };
}

/**
 * The movements that need legs, for characters who float: wings and gown carry
 * them, and the weapon in the leading hand does what others do with their feet.
 * Attacks keep the pictures and moments of the ones they replace.
 */
export const GLIDE_CLIPS = {
  // The wings push first, then the body rises, and head and arms follow.
  idle: createLoop(11, (wave) => ({
    px: -4 + wave(0.6) * 1.5,
    ph: 159 + wave(0.4) * 2.4,
    lean: 8.5 + wave(1.2) * 1.4,
    cu: 4 + wave(1) * 1.5,
    head: -7 - wave(1.9) * 2,
    yaw: 0.45 + wave(1.4) * 0.04,
    shr: wave(0) * 4,
    a1: 124 - wave(1.4) * 3,
    a2: 14 - wave(2) * 5,
    b1: 62 - wave(1.3) * 3,
    b2: -62 - wave(1.9) * 5,
  })),
  walk_forward: createLoop(16, (wave) => ({
    px: 6,
    ph: 161 + wave(0.5) * 3,
    lean: 20 + wave(0.9) * 2,
    cu: 5 + wave(1.2) * 1.5,
    head: -19 - wave(1.4) * 2,
    yaw: 0.3 + wave(1) * 0.08,
    shr: wave(0) * 7,
    a1: 142 - wave(1.4) * 5,
    a2: 66 - wave(2) * 8,
    b1: 76 - wave(1.3) * 4,
    b2: -40 - wave(1.9) * 5,
  })),
  walk_backward: createLoop(15, (wave) => ({
    px: -8,
    ph: 160 + wave(0.5) * 3,
    lean: -3 + wave(0.9) * 2,
    cu: 4 + wave(1.2) * 1.5,
    head: -1 - wave(1.4) * 2,
    yaw: 0.4 + wave(1) * 0.08,
    shr: wave(0) * 7,
    a1: 104 - wave(1.4) * 5,
    a2: -14 - wave(2) * 6,
    b1: 50 - wave(1.3) * 4,
    b2: -72 - wave(1.9) * 5,
  })),
  // The wings lift the stretched body, which turns upright on the way.
  get_up: fillFrames({
    from: {
      ...READY,
      px: 44, ph: 45, lean: -88, cu: 0, yaw: 1.4, head: 4,
      a1: 170, a2: 176, b1: -14, b2: 14, fx: 190, nx: 156,
    },
    keys: [
      [2, { px: 40, ph: 62, lean: -76, cu: 8, shr: -12, head: 10, a1: 166, a2: 170, b1: 4, b2: 10 }],
      [5, { px: 24, ph: 124, lean: -42, cu: 6, yaw: 0.9, shr: 14, head: 6, a1: 140, a2: 110, b1: 40, b2: -4 }],
      [8, { px: 6, ph: 162, lean: -8, cu: 2, yaw: 0.5, shr: -4, head: 0, a1: 124, a2: 40, b1: 56, b2: -40 }],
      [11, READY],
    ],
    events: {},
  }),
  // A level cut from the far shoulder.
  attack_combo_03: fillFrames({
    from: READY,
    keys: [
      [2, { px: -14, ph: 150, lean: 6, yaw: 0.9, shr: -6, head: 0, a1: 100, a2: -20, b1: 30, b2: -150 }],
      [4, { px: 18, ph: 156, lean: 10, yaw: 0.35, shr: 0, a1: 124, a2: 40, b1: 20, b2: -70, bs: 1.06 }],
      [5, { px: 38, ph: 154, lean: 16, yaw: -0.2, shr: 7, head: -13, a1: 146, a2: 96, b1: 20, b2: 8, bs: 1.12 }],
      [7, { px: 38, b1: 24, b2: 18, bs: 1.04, shr: 5 }],
      [9, { px: 26, yaw: 0.1, shr: 2, a1: 130, a2: 50, b1: 40, b2: -10, bs: 1 }],
      [12, READY],
    ],
    events: { anticipation_start: 0, attack_start: 4, impact: 5, attack_end: 7, recovery_start: 8, recovery_end: 12 },
  }),
  // The wings throw the body up behind a cut at the height of the head.
  attack_high_kick: fillFrames({
    from: READY,
    keys: [
      [2, { px: -18, ph: 136, lean: 20, cu: 10, yaw: 1, shr: -14, head: -14, a1: 90, a2: -30, b1: 40, b2: -166 }],
      [3, { px: 10, ph: 172, lean: 4, cu: 0, yaw: 0.5, shr: -4, a1: 120, a2: 30, b1: 0, b2: -96, bs: 1.08 }],
      [4, { px: 42, ph: 186, lean: 10, yaw: -0.3, shr: 14, head: -8, a1: 154, a2: 120, b1: -6, b2: -12, bs: 1.14 }],
      [6, { px: 42, ph: 184, lean: 14, shr: 12, b1: 6, b2: 8, bs: 1.06 }],
      [8, { px: 28, ph: 168, lean: 14, cu: 4, yaw: 0.1, shr: 3, a1: 134, a2: 60, b1: 36, b2: -14, bs: 1 }],
      [11, READY],
    ],
    events: { anticipation_start: 0, attack_start: 3, impact: 4, attack_end: 6, recovery_start: 7, recovery_end: 11 },
  }),
  // A stab along the ground.
  crouch_kick: fillFrames({
    from: LOW,
    keys: [
      [1, { px: -16, ph: 96, yaw: 0.8, a1: 96, a2: -20, b1: 118, b2: 10 }],
      [2, { px: 6, lean: 30, yaw: 0.2, b1: 74, b2: 14, bs: 1.06 }],
      [3, { px: 28, ph: 94, lean: 34, head: -34, yaw: -0.15, a1: 132, a2: 80, b1: 36, b2: 14, bs: 1.14 }],
      [4, { b1: 38, bs: 1.08 }],
      [5, { px: 18, lean: 28, yaw: 0.1, a1: 110, a2: 10, b1: 54, b2: -14, bs: 1 }],
      [7, LOW],
    ],
    events: { anticipation_start: 0, attack_start: 2, impact: 3, attack_end: 4, recovery_start: 5, recovery_end: 7 },
  }),
  // Mows from above the far shoulder down to the ground.
  crouch_sweep: fillFrames({
    from: LOW,
    keys: [
      [2, { px: -16, ph: 104, lean: 14, cu: 6, yaw: 1, shr: -8, head: -12, a1: 90, a2: -30, b1: 6, b2: -140 }],
      [3, { px: 10, ph: 96, lean: 24, yaw: 0.4, shr: 0, a1: 112, a2: 20, b1: 26, b2: -50, bs: 1.08 }],
      [4, { px: 34, ph: 86, lean: 38, cu: 12, yaw: -0.2, shr: 8, head: -38, a1: 142, a2: 110, b1: 48, b2: 26, bs: 1.12 }],
      [6, { px: 34, b1: 56, b2: 32, bs: 1.05 }],
      [8, { px: 16, ph: 94, lean: 30, yaw: 0.2, shr: 4, head: -28, a1: 110, a2: 20, b1: 66, b2: -20, bs: 1 }],
      [10, LOW],
    ],
    events: { anticipation_start: 0, attack_start: 3, impact: 4, attack_end: 6, recovery_start: 7, recovery_end: 10 },
  }),
  // Shoots along the ground behind the point of the weapon.
  attack_slide: fillFrames({
    from: READY,
    keys: [
      [1, { px: -20, ph: 130, lean: 22, cu: 10, yaw: 0.85, shr: -6, head: -18, a1: 96, a2: -10, b1: 104, b2: 0 }],
      [2, { px: 0, ph: 104, lean: 34, yaw: 0.4, shr: 0, head: -32, a1: 128, a2: 80, b1: 76, b2: 12, bs: 1.06 }],
      [3, { px: 34, ph: 88, lean: 48, cu: 12, yaw: -0.15, shr: 8, head: -48, a1: 166, a2: 160, b1: 34, b2: 14, bs: 1.14 }],
      [6, { px: 36, ph: 86, lean: 46, a1: 162, a2: 154, b1: 36, bs: 1.08 }],
      [8, { px: 20, ph: 112, lean: 26, cu: 8, yaw: 0.2, shr: 2, head: -22, a1: 132, a2: 60, b1: 58, b2: -20, bs: 1 }],
      [11, READY],
    ],
    events: { anticipation_start: 0, attack_start: 2, impact: 3, attack_end: 6, recovery_start: 8, recovery_end: 11 },
  }),
  // Stabs down out of a dive.
  air_kick: fillFrames({
    from: AIR,
    keys: [
      [1, { lean: 2, cu: -4, yaw: 0.85, shr: -10, head: 4, a1: 60, a2: -40, b1: 96, b2: -10 }],
      [2, { lean: 20, cu: 4, yaw: 0.4, shr: 0, b1: 70, b2: 40, bs: 1.06 }],
      [3, { px: 8, lean: 36, cu: 8, yaw: -0.1, shr: 10, head: -34, a1: 150, a2: 120, b1: 34, b2: 46, bs: 1.14 }],
      [5, { b1: 36, b2: 48, bs: 1.05 }],
      [7, FALLING],
    ],
    events: { anticipation_start: 0, attack_start: 2, impact: 3, attack_end: 5, recovery_end: 7 },
  }),
} as const satisfies Partial<Record<AnimationName, SourceClip>>;
