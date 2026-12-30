import { fillFrames } from "./keyframes";
import type { SourcePose } from "./source-clip";

/**
 * Movements the reference does not have. They use its poses and its rhythm.
 * Attacks draw back, strike within one or two pictures, hold, and settle slowly.
 */

/** Ready to fight, as every attack of the reference starts. */
export const READY: SourcePose = {
  px: -4, ph: 158, lean: 9, cu: 5, st: 1, yaw: 0.45, shr: 0, head: -7,
  a1: 124, a2: 14, as: 1, b1: 62, b2: -62, bs: 1,
  nx: -66, ny: 0, na: 0, fx: 56, fy: 0, fa: 0,
};
/** The last pose of the reference's `crouch`. */
export const LOW: SourcePose = {
  ...READY,
  ph: 102, lean: 24, cu: 12, shr: 3, head: -24,
  a1: 92, a2: -46, b1: 58, b2: -76, nx: -74, fx: 62,
};
/** The highest moment of the reference's `jump_air`. */
export const AIR: SourcePose = {
  ...READY,
  ph: 192, lean: 16, cu: 8, head: -14,
  a1: 70, a2: -30, b1: 36, b2: -54, nx: -36, ny: 84, na: 40, fx: 62, fy: 104, fa: 14,
};
/** Falling, with the legs reaching for the ground. */
export const FALLING: Partial<SourcePose> = {
  ph: 188, lean: 10, cu: 6, st: 1, yaw: 0.45, shr: 0, head: -14,
  a1: 35, a2: -24, as: 1, b1: 8, b2: -46, bs: 1,
  nx: -48, ny: 40, na: 26, fx: 56, fy: 48, fa: 6,
};

/** The movements, as important poses. */
export const OWN_CLIPS = {
  attack_high_kick: fillFrames({
    from: READY,
    keys: [
      [1, { px: -10, ph: 146, lean: 18, yaw: 0.55, a1: 100, a2: -50, b1: 70, b2: -80 }],
      [2, { px: 0, ph: 156, lean: 4, yaw: 0.8, a1: 114, a2: 10, nx: 10, ny: 70, na: -4 }],
      [3, { px: 18, ph: 168, lean: -14, yaw: 1, a1: 128, a2: 60, b1: 44, b2: -76, nx: 60, ny: 140, na: -30, fx: 40 }],
      [4, { px: 30, ph: 170, lean: -38, cu: -6, st: 1.03, yaw: 1.3, head: 30, a1: 145, a2: 110, b1: 18, b2: -92, nx: 207, ny: 211, na: -100 }],
      [6, { nx: 208, ny: 206, lean: -36 }],
      [8, { px: 28, ph: 160, lean: -4, cu: 0, st: 1, yaw: 0.9, head: 0, a1: 112, a2: 30, b1: 50, b2: -74, nx: 90, ny: 110, na: -20 }],
      [10, { px: 12, ph: 152, lean: 13, cu: 3, yaw: 0.5, head: -6, a1: 118, a2: 17, b1: 70, b2: -54, nx: -24, ny: 12, na: 14, fx: 52 }],
      [11, READY],
    ],
    events: { anticipation_start: 0, attack_start: 3, impact: 4, attack_end: 6, recovery_start: 7, recovery_end: 11 },
  }),
  // Seizes with the empty hand, then hurls away with the whole body.
  attack_throw: fillFrames({
    from: READY,
    keys: [
      [1, { px: -8, ph: 150, lean: 8, yaw: 0.2, a1: 140, a2: -10 }],
      [2, { px: 26, ph: 148, lean: 18, yaw: 1.1, a1: 40, a2: 4, as: 1.06, fx: 80, fy: 6, fa: -8 }],
      [3, { px: 40, ph: 144, lean: 18, cu: 5, yaw: 1.15, head: -16, b1: 88, b2: -38, a1: 4, a2: -4, as: 1.12, na: 30, fx: 92, fy: 0, fa: 0 }],
      [4, { a1: 10, a2: -30, as: 1.04, lean: 14, px: 34 }],
      [5, { px: 26, ph: 140, lean: 4, yaw: 1, a1: 24, a2: -76, as: 1, head: -8 }],
      [6, { px: 50, ph: 138, lean: 24, cu: 6, yaw: 1.2, a1: -4, a2: 8, as: 1.12, head: -20, na: 44, fx: 100 }],
      [8, { px: 48, lean: 22, a1: 8, a2: 16, as: 1.02 }],
      [11, READY],
    ],
    events: { anticipation_start: 0, attack_start: 2, impact: 3, attack_end: 4, recovery_start: 6, recovery_end: 11 },
  }),
  attack_rising: fillFrames({
    from: READY,
    keys: [
      [1, { px: 0, ph: 108, lean: 32, cu: 12, st: 0.96, yaw: 0.8, shr: 5, head: -24, b1: 104, b2: 48, a1: 110, a2: -20 }],
      [2, { px: 20, ph: 150, lean: 16, cu: 6, yaw: 0.3, b1: 60, b2: 20, bs: 1.1, na: 30 }],
      [3, { px: 30, ph: 194, lean: -6, cu: -6, st: 1.08, yaw: -0.1, shr: -6, head: 2, b1: -40, b2: -68, bs: 1.14, a1: 118, a2: 30, nx: -34, ny: 24, na: 56, fx: 44, fy: 96, fa: 22 }],
      [5, { lean: -10, b1: -54, b2: -80, bs: 1.06, nx: -40, ny: 40, fy: 104 }],
      [7, FALLING],
      [8, { px: 6, ph: 122, lean: 26, cu: 10, head: -22, a1: 100, a2: -10, b1: 66, b2: -40, nx: -68, ny: 0, na: 0, fx: 60, fy: 0, fa: 0 }],
      [11, READY],
    ],
    events: { anticipation_start: 0, attack_start: 2, impact: 3, attack_end: 5, ground_contact: 8, recovery_end: 11 },
  }),
  attack_rush: fillFrames({
    from: READY,
    keys: [
      [1, { px: -14, ph: 128, lean: 28, a1: 140, a2: 80, b1: 50, b2: -76 }],
      [2, { px: -24, ph: 114, lean: 36, yaw: 0.2, head: -30, a1: 148, a2: 100, b1: 40, b2: -88 }],
      [3, { px: -26, ph: 112 }],
      [4, { px: 14, ph: 160, lean: 10, yaw: 0.8, head: -6, nx: -50, ny: 24, na: 56, fx: 90, fy: 84, fa: -10, b1: 14, b2: -104 }],
      [5, { px: 24, ph: 176, lean: -34, cu: -6, st: 1.04, yaw: 1.1, head: 28, a1: 160, a2: 140, b1: -6, b2: -126, nx: 34, ny: 104, na: 24, fx: 257, fy: 149, fa: -84 }],
      [7, { lean: -32, fx: 256, fy: 145 }],
      [8, { px: 20, ph: 146, lean: 6, cu: 4, st: 1, yaw: 0.7, head: -6, a1: 120, a2: 30, b1: 40, b2: -84, nx: -40, ny: 16, na: 24, fx: 96, fy: 20, fa: -14 }],
      [9, { ph: 118, lean: 30, cu: 10, head: -28, nx: -72, ny: 0, na: 20, fx: 88, fy: 0, fa: 0 }],
      [12, READY],
    ],
    events: { anticipation_start: 0, attack_start: 4, impact: 5, attack_end: 7, recovery_start: 9, recovery_end: 12 },
  }),
  // Glides through the opponent behind a straight arm.
  attack_pierce: fillFrames({
    from: READY,
    keys: [
      [1, { px: -20, ph: 122, lean: 24, cu: 8, yaw: 0.8, head: -20, a1: 96, a2: 0, b1: 84, b2: -34 }],
      [2, { px: 4, ph: 124, lean: 32, yaw: 0.3, b1: 34, b2: -4, bs: 1.06, a1: 130, a2: 90, nx: -96, ny: 14, na: 40, fx: 84, fy: 20, fa: -10 }],
      [3, { px: 34, ph: 122, lean: 38, cu: 6, yaw: -0.1, head: -34, b1: 6, b2: 0, bs: 1.14, a1: 164, a2: 158, nx: -150, ny: 42, na: 64, fx: 104, fy: 18, fa: 4 }],
      [5, { px: 36, bs: 1.08 }],
      [7, { px: 8, ph: 120, lean: 10, cu: 8, yaw: 0.3, head: -14, b1: 40, b2: -30, bs: 1, a1: 126, a2: 40, nx: -70, ny: 0, na: 0, fx: 96, fy: 4, fa: -16 }],
      [10, READY],
    ],
    events: { anticipation_start: 0, attack_start: 2, impact: 3, attack_end: 5, recovery_start: 7, recovery_end: 10 },
  }),
  // Slides along the ground, feet first, and stays low for as long as it hits.
  attack_slide: fillFrames({
    from: READY,
    keys: [
      [1, { px: -16, ph: 126, lean: 30, cu: 8, head: -22, a1: 130, a2: 60, b1: 70, b2: -50 }],
      [2, { px: -6, ph: 108, lean: 14, yaw: 0.8, head: -8, a1: 146, a2: 100, nx: -30, fx: 100, fy: 14, fa: -20 }],
      [3, { px: -10, ph: 74, lean: -32, cu: 6, st: 1.02, yaw: 1, head: 24, a1: 128, a2: 96, b1: 50, b2: 6, nx: 56, ny: 8, na: -24, fx: 196, fy: 4, fa: -66 }],
      [6, { px: -8, ph: 76, lean: -28, head: 20, a1: 124, fx: 194 }],
      [8, { px: 6, ph: 100, lean: 20, cu: 10, yaw: 0.7, head: -20, a1: 118, a2: 20, b1: 60, b2: -50, nx: -40, ny: 0, na: 10, fx: 100, fy: 0, fa: 0 }],
      [11, READY],
    ],
    events: { anticipation_start: 0, attack_start: 2, impact: 3, attack_end: 6, recovery_start: 8, recovery_end: 11 },
  }),
  // Drives the hand down and tears up whatever is in the ground.
  attack_eruption: fillFrames({
    from: READY,
    keys: [
      [1, { px: -14, ph: 162, lean: -4, cu: -4, yaw: 0.7, shr: -7, head: 4, a1: 110, a2: -10, b1: -36, b2: -108 }],
      [2, { px: -16, ph: 164, lean: -8, b1: -56, b2: -122 }],
      [3, { px: 12, ph: 128, lean: 30, cu: 10, yaw: 0.1, shr: 4, head: -30, a1: 136, a2: 70, b1: 26, b2: 30, bs: 1.1, na: 14 }],
      [4, { px: 22, ph: 112, lean: 40, cu: 13, yaw: -0.1, head: -40, a1: 150, a2: 110, b1: 48, b2: 44, bs: 1.12, na: 20 }],
      [6, { px: 14, ph: 150, lean: 6, cu: -2, yaw: 0, shr: -6, head: -6, a1: 128, a2: 50, b1: -8, b2: -44, bs: 1.08, na: 6 }],
      [8, { px: 10, ph: 158, lean: 0, cu: -4, yaw: 0.05, head: -2, b1: -22, b2: -56, bs: 1.03, na: 0 }],
      [10, { px: 2, ph: 156, lean: 8, cu: 2, yaw: 0.3, shr: 0, a1: 124, a2: 24, b1: 40, b2: -60, bs: 1 }],
      [12, READY],
    ],
    events: { anticipation_start: 0, attack_start: 3, impact: 4, attack_end: 8, recovery_start: 9, recovery_end: 12 },
  }),
  // Gathers everything, lifts it over the head and throws it down as a wave.
  ultimate_wave: fillFrames({
    from: READY,
    keys: [
      [2, { px: -8, ph: 120, lean: 30, cu: 14, shr: 5, head: -14, a1: 80, a2: -30, b1: 66, b2: -70, fx: 60 }],
      [4, { px: -18, ph: 172, lean: -12, cu: -10, st: 1.05, yaw: 0.6, shr: -9, head: 4, a1: -40, a2: -96, b1: -58, b2: -98 }],
      [6, { px: -22, lean: -16, a1: -48, a2: -104, b1: -70, b2: -112 }],
      [7, { px: -4, ph: 164, lean: 8, cu: 4, yaw: 0.2, shr: 0, head: -10, a1: -30, a2: -50, b1: -40, b2: -56, bs: 1.08, fx: 74, fy: 10, fa: -10 }],
      [8, { px: 30, ph: 108, lean: 46, cu: 15, st: 1, yaw: -0.1, shr: 6, head: -44, a1: 66, a2: 40, b1: 34, b2: 30, bs: 1.12, nx: -92, na: 24, fx: 92, fy: 0, fa: 0 }],
      [10, { px: 28, ph: 104, a1: 74, a2: 48, bs: 1.06 }],
      [13, { px: 26, ph: 106, lean: 43, head: -40, bs: 1.02 }],
      [16, { px: 8, ph: 136, lean: 22, cu: 10, yaw: 0.2, shr: 2, head: -14, a1: 112, a2: 30, b1: 56, b2: -20, bs: 1, nx: -76, na: 0, fx: 70 }],
      [19, READY],
    ],
    events: { charge_start: 1, roar: 4, attack_start: 7, impact: 8, attack_end: 10, recovery_start: 13, recovery_end: 19 },
  }),
  // Gathers everything, roars, and holds a beam with the whole body.
  ultimate_beam: fillFrames({
    from: READY,
    keys: [
      [2, { px: -8, ph: 122, lean: 30, cu: 14, shr: 5, head: -14, a1: 80, a2: -30, b1: 66, b2: -70, fx: 60 }],
      [4, { px: -14, ph: 172, lean: -14, cu: -12, st: 1.05, shr: -8, head: -4, a1: 160, a2: 200, b1: -20, b2: -80 }],
      [5, { lean: -16 }],
      [7, { px: -36, ph: 138, lean: -4, cu: 0, st: 1, yaw: 0.95, shr: 0, head: -4, a1: 60, a2: -20, b1: 96, b2: -30, nx: -86, fx: 66 }],
      [8, { px: -10, lean: 8, yaw: 0.3, b1: 40, b2: -4, bs: 1.04, a1: 100, a2: 40, fx: 84, fy: 6, fa: -8 }],
      [9, { px: 22, ph: 134, lean: 18, cu: 4, yaw: -0.1, head: -18, b1: 4, b2: 0, bs: 1.12, a1: 150, a2: 130, nx: -96, na: 14, fx: 92, fy: 0, fa: 0 }],
      [11, { px: 12, ph: 130, lean: 13, bs: 1.04 }],
      [13, { px: 17, ph: 132, lean: 15, bs: 1.07 }],
      [15, { px: 12, ph: 130, lean: 13, bs: 1.04 }],
      [17, { px: 0, ph: 138, lean: 18, cu: 10, yaw: 0.2, head: -6, b1: 50, b2: -10, bs: 1, a1: 118, a2: 40, nx: -76, na: 0, fx: 70 }],
      [20, READY],
    ],
    events: { charge_start: 1, roar: 4, attack_start: 8, impact: 9, attack_end: 15, recovery_start: 17, recovery_end: 20 },
  }),
  crouch_punch: fillFrames({
    from: LOW,
    keys: [
      [1, { px: -12, yaw: 0.72, a1: 110, a2: -40, b1: 94, b2: -70 }],
      [2, { px: 8, yaw: 0.2, b1: 30, b2: -14, bs: 1.06, fx: 72, fy: 5, fa: -8 }],
      [3, { px: 22, ph: 96, lean: 28, head: -28, yaw: -0.12, b1: 2, b2: 6, bs: 1.16, na: 18, fx: 80, fy: 0, fa: 0 }],
      [4, { px: 23, b1: 5, bs: 1.08 }],
      [5, { px: 16, yaw: 0.1, b1: 26, b2: -18, bs: 1, na: 10 }],
      [7, LOW],
    ],
    events: { anticipation_start: 0, attack_start: 2, impact: 3, attack_end: 4, recovery_start: 5, recovery_end: 7 },
  }),
  crouch_kick: fillFrames({
    from: LOW,
    keys: [
      [1, { px: -14, ph: 98, lean: 20, fx: 48, fy: 22, fa: 12 }],
      [2, { px: -8, lean: 10, yaw: 0.7, fx: 92, fy: 36, fa: -24 }],
      [3, { px: 8, ph: 100, lean: -9, cu: 4, yaw: 0.95, head: 3, a1: 122, a2: 30, b1: 78, b2: -50, fx: 224, fy: 6, fa: -62 }],
      [4, { fx: 222, fy: 8 }],
      [5, { px: 0, lean: 6, fx: 150, fy: 20, fa: -30 }],
      [7, LOW],
    ],
    events: { anticipation_start: 0, attack_start: 2, impact: 3, attack_end: 4, recovery_start: 5, recovery_end: 7 },
  }),
  crouch_sweep: fillFrames({
    from: LOW,
    keys: [
      [1, { px: -14, ph: 94, lean: 34, yaw: 0.1, a1: 70, a2: 0, b1: 88, b2: -30 }],
      [2, { px: -12, ph: 88, lean: 36, yaw: 0, nx: -78, ny: 8, na: 24 }],
      [3, { px: 6, ph: 86, lean: 12, yaw: 0.9, nx: 30, ny: 22, na: -30, fx: 40 }],
      [4, { px: 16, ph: 84, lean: -18, cu: -4, yaw: 1.4, head: 14, a1: 150, a2: 130, b1: 48, b2: -60, nx: 200, ny: 4, na: -66, fx: 32 }],
      [6, { nx: 197, lean: -14 }],
      [8, { px: 8, ph: 92, lean: 10, cu: 6, yaw: 0.9, head: -10, a1: 110, a2: 10, b1: 56, b2: -70, nx: 70, ny: 20, na: -10, fx: 44 }],
      [10, LOW],
    ],
    events: { anticipation_start: 0, attack_start: 3, impact: 4, attack_end: 6, recovery_start: 7, recovery_end: 10 },
  }),
  air_punch: fillFrames({
    from: AIR,
    keys: [
      [1, { lean: 0, cu: -6, yaw: 0.75, head: 4, b1: -66, b2: -112, a1: 50, a2: -40 }],
      [2, { lean: 14, cu: 4, yaw: 0.3, head: -10, b1: -20, b2: -46, bs: 1.08 }],
      [3, { lean: 34, cu: 12, yaw: -0.05, head: -32, b1: 30, b2: 34, bs: 1.14, a1: 120, a2: 60, nx: -58, ny: 74 }],
      [5, { b1: 36, b2: 44, bs: 1.04 }],
      [7, FALLING],
    ],
    events: { anticipation_start: 0, attack_start: 2, impact: 3, attack_end: 5, recovery_end: 7 },
  }),
  air_kick: fillFrames({
    from: AIR,
    keys: [
      [1, { lean: 22, nx: -30, ny: 96, fx: 46, fy: 122, fa: 14 }],
      [2, { lean: 6, yaw: 0.7, fx: 100, fy: 110, fa: -14 }],
      [3, { px: 4, lean: -16, cu: -2, st: 1.03, yaw: 1, head: 12, a1: 140, a2: 80, b1: 54, b2: -46, nx: 12, ny: 112, na: 34, fx: 210, fy: 66, fa: -52 }],
      [5, { fx: 208, fy: 63 }],
      [7, FALLING],
    ],
    events: { anticipation_start: 0, attack_start: 2, impact: 3, attack_end: 5, recovery_end: 7 },
  }),
  air_slam: fillFrames({
    from: AIR,
    keys: [
      [1, { lean: -4, cu: -8, st: 1.03, head: 8, a1: -25, a2: -91, b1: -31, b2: -93 }],
      [2, { lean: -20, cu: -12, st: 1.05, shr: -10, head: 14, a1: -74, a2: -124, b1: -66, b2: -118, nx: -62, ny: 98, na: 52, fx: 48, fy: 112, fa: 22 }],
      [3, { lean: 16, cu: 6, st: 1.07, head: -10, a1: -34, a2: -44, as: 1.1, b1: -28, b2: -40, bs: 1.1 }],
      [4, { lean: 54, cu: 18, st: 0.97, shr: 6, head: -44, a1: 44, a2: 50, as: 1.08, b1: 36, b2: 48, bs: 1.08, nx: -74, ny: 104, na: 60, fx: 92, fy: 108, fa: 0 }],
      [6, { as: 1.02, bs: 1.02 }],
      [8, FALLING],
    ],
    events: { anticipation_start: 0, attack_start: 3, impact: 4, attack_end: 6, recovery_end: 8 },
  }),
  // A short hop away from the opponent, with the guard up.
  backdash: fillFrames({
    from: { ...READY, px: 0, ph: 146, lean: 14 },
    keys: [
      [1, { px: 6, ph: 128, lean: 22, cu: 8, a1: 112, a2: -20, b1: 66, b2: -60, fx: 62 }],
      [2, { px: -14, ph: 158, lean: -8, cu: -2, head: 2, a1: 96, a2: -30, b1: 44, b2: -70, nx: -86, ny: 16, na: 10, fx: 70, fy: 30, fa: -26 }],
      [4, { px: -22, ph: 160, lean: -10, nx: -92, ny: 14, fx: 62, fy: 28, fa: -22 }],
      [5, { px: -26, ph: 126, lean: 10, cu: 8, head: -14, a1: 104, a2: -10, b1: 62, b2: -54, nx: -92, ny: 0, na: 0, fx: 46, fy: 4, fa: -8 }],
      [6, { px: -16, ph: 138, lean: 12, fy: 0, fa: 0, nx: -80, fx: 50 }],
      [7, READY],
    ],
    events: {},
  }),
  crouch_block: fillFrames({
    from: { ...LOW, px: -26, lean: 16, cu: 12, head: -8, shr: -6, a1: 42, a2: -108, b1: 34, b2: -116 },
    keys: [
      [1, { px: -36, ph: 94, lean: 8, a1: 50, a2: -116, b1: 42, b2: -124, fa: -8 }],
      [3, { px: -31, ph: 96, lean: 14 }],
      [5, { px: -20, ph: 100, lean: 18, a1: 40, a2: -104, b1: 34, b2: -110, fa: 0 }],
    ],
    events: { impact: 0 },
  }),
  crouch_hit: fillFrames({
    from: { ...LOW, px: -14, lean: 4, cu: -2, head: -26, a1: 92, a2: 10, b1: 40, b2: -40 },
    keys: [
      [1, { px: -32, ph: 98, lean: -14, cu: -12, head: -34, yaw: 0.75, shr: -4, a1: 66, a2: 4, b1: 12, b2: -52, fx: 54, fy: 6, fa: -16 }],
      [2, { px: -36, ph: 96, lean: -16, b1: 20, b2: -58 }],
      [4, { px: -26, ph: 94, lean: 18, cu: 14, head: 6, yaw: 0.45, shr: 4, a1: 98, a2: -4, b1: 66, b2: -30, fx: 58, fy: 0, fa: 0 }],
      [7, LOW],
    ],
    events: { hit: 0, peak: 1, recovery_start: 4, recovery_end: 7 },
  }),
} as const;
