import type { MoveId } from "../engine/types";

import type { AttackPoses } from "./attack-poses";
import { LOW, TUCKED, pose } from "./poses";

/** Kicks need legs. Heroes who hover swing their weapon with the same timing and reach. */
export const GLIDE_ATTACKS: Readonly<
  Record<Extract<MoveId, "lightKick" | "heavyKick" | "lowKick" | "sweep" | "airKick">, AttackPoses>
> = {
  lightKick: {
    windup: pose({ lean: -4, frontArm: { upper: 112, fore: 150 } }),
    strike: pose({ hip: { x: 35, y: 75 }, lean: 18, frontArm: { upper: 72, fore: 80 } }),
  },
  heavyKick: {
    windup: pose({ hip: { x: -40, y: 50 }, lean: -14, frontArm: { upper: 158, fore: 196 } }),
    strike: pose({
      hip: { x: 80, y: 120 },
      lean: 28,
      head: -14,
      frontArm: { upper: 80, fore: 62 },
      backArm: { upper: -70, fore: -30 },
    }),
  },
  lowKick: {
    windup: pose({ ...LOW, frontArm: { upper: -10, fore: 70 } }),
    strike: pose({ ...LOW, lean: 26, frontArm: { upper: 64, fore: 72 } }),
  },
  sweep: {
    windup: pose({ ...LOW, lean: 4, frontArm: { upper: -60, fore: -30 } }),
    strike: pose({
      ...LOW,
      hip: { x: 40, y: 250 },
      lean: 34,
      head: -22,
      frontArm: { upper: 58, fore: 54 },
      backArm: { upper: -60, fore: -30 },
    }),
  },
  airKick: {
    windup: pose({ ...TUCKED, lean: -4, frontArm: { upper: 125, fore: 170 } }),
    strike: pose({
      ...TUCKED,
      lean: 26,
      frontArm: { upper: 64, fore: 70 },
      backArm: { upper: -80, fore: -60 },
    }),
  },
};
