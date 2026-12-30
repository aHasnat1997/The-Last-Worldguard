import type { EffectColors } from "../../shared/effects/cues";
import { createPoleMoves } from "../../shared/motion/pole-moves";
import { createPosture } from "../../shared/motion/posture";
import type { Adaptations } from "../../shared/motion/retarget";
import type { SourcePose } from "../../shared/motion/source-clip";
import { aim, BROKEN_FALL, LAST_FALL } from "../../shared/motion/weapon-moves";

/** Holds the shield in front of the body, with the spear ready above it. */
const GUARD: Partial<SourcePose> = { yaw: -0.1, a1: 16, a2: -38, b1: 70, b2: -30 };
/** Stands taller than the reference, as drawn, and keeps the shield at the side. */
export const posture = createPosture({
  lift: 13,
  rearArm: { upper: 136, fore: 96, follow: 0.2 },
  busy: new Set(["block_reaction", "crouch_block", "knockdown", "death", "get_up"]),
});

/**
 * What differs from the shared animations, picture by picture. Bijoya thrusts
 * with the spear, which points forwards and up between the attacks, and guards
 * with the shield.
 */
export const adaptations: Adaptations = {
  ...createPoleMoves({ standing: -58, crouching: -46 }),
  idle: aim([-58, -57.6, -57, -56.4, -56, -56, -56.4, -57, -57.6, -58, -58.3, -58.3]),
  walk_forward: aim([-54, -54, -55, -56, -58, -59, -59, -59, -58, -57, -56, -55]),
  walk_backward: aim([-59, -58, -57, -56, -55, -54, -54, -55, -56, -57, -58, -59]),
  crouch: aim([-58, -54, -50, -47, -46]),
  jump_air: aim([-58, -58, -56, -54, -52, -50, -52, -54]),
  landing: aim([-52, -40, -40, -46, -56]),
  dash: aim([-58, -40, -26, -22, -22, -36, -54]),
  backdash: aim([-56, -54, -58, -60, -60, -54, -56, -58]),
  attack_combo_03: aim([-58, -58, -58, -60, -62, -64, -64, -64, -62, -60, -58, -58, -58]),
  attack_high_kick: aim([-58, -60, -62, -64, -64, -64, -64, -64, -62, -60, -58, -58]),
  attack_throw: aim([-58, -58, -60, -62, -64, -64, -64, -62, -60, -58, -58, -58]),
  attack_rising: aim([-58, -20, -46, -80, -86, -86, -86, -82, -54, -56, -58, -58]),
  crouch_kick: aim([-46, -47, -48, -48, -48, -48, -47, -46]),
  crouch_sweep: aim([-46, -42, -38, -40, -42, -42, -42, -43, -44, -45, -46]),
  block_reaction: aim([-58, -60, -60, -60, -60, -58], [GUARD, GUARD, GUARD, GUARD, GUARD, GUARD]),
  crouch_block: aim([-48, -50, -50, -50, -48, -46], [GUARD, GUARD, GUARD, GUARD, GUARD, GUARD]),
  crouch_hit: aim([-48, -56, -58, -52, -46, -46, -46, -46]),
  // Pushes up behind the flat shield.
  get_up: {
    1: { a1: 172, a2: 178 },
    2: { a1: 166, a2: 172 },
    3: { a1: 154, a2: 150 },
    4: { a1: 140, a2: 124 },
    5: { a1: 126, a2: 104 },
    6: { a1: 116, a2: 92 },
    7: { a1: 112, a2: 88 },
    8: { a1: 112, a2: 88 },
    9: { a1: 114, a2: 90 },
    10: { a1: 116, a2: 82 },
    11: { a1: 117, a2: 78 },
  },
  knockdown: BROKEN_FALL,
  death: LAST_FALL,
  victory: aim([-58, -40, -14, -4, -36, -76, -88, -90, -90, -90, -90, -90, -90]),
  defeat: aim([-58, -58, -56, -54, -52, -50, -48, -46, -46, -46, -46, -46]),
};

/** Violet storm light with a pale golden middle. */
export const colors: EffectColors = [0x2f2d5c, 0x8a86d0, 0xfbe9b0];
