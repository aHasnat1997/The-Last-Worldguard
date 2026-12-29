import type { MoveId } from "../engine/types";
import type { HeroId } from "@/types/hero";

/** Directions of an arm in degrees: 0 is down, 90 forwards, 180 up. */
export interface Arm {
  /** From shoulder to elbow. */
  upper: number;
  /** From elbow to hand. */
  fore: number;
}

/** Where a foot is, compared with the original drawing. */
export interface Foot {
  /** Shift forwards. */
  x: number;
  /** Height above the ground. */
  lift: number;
  /** Direction in degrees: 0 stands flat, 90 kicks forwards. */
  pitch: number;
}

/** One pose of a hero who faces right. Lengths are in units of the drawing. */
export interface Pose {
  /** Shift of the hips. Positive `y` crouches. */
  hip: { x: number; y: number };
  /** Upper body, in degrees. Positive leans forwards. */
  lean: number;
  /** Head, in degrees. */
  head: number;
  /** Whole body around the hips, in degrees. Negative falls backwards. */
  spin: number;
  /** 1 keeps the feet on the ground while the hips move; 0 moves them along. */
  planted: number;
  /** The arm nearer the opponent. */
  frontArm: Arm;
  /** The other arm. */
  backArm: Arm;
  /** The foot nearer the opponent. */
  frontFoot: Foot;
  /** The other foot. */
  backFoot: Foot;
}

/** The two important poses of an attack. */
export interface AttackPoses {
  /** Drawing back, which warns the opponent and gives the attack its weight. */
  windup: Pose;
  /** The moment it connects. */
  strike: Pose;
}

/** Ready to fight. Every other pose only lists what differs from this one. */
export const READY: Pose = {
  hip: { x: -10, y: 70 },
  lean: 7,
  head: -4,
  spin: 0,
  planted: 1,
  frontArm: { upper: 38, fore: 128 },
  backArm: { upper: -28, fore: 62 },
  frontFoot: { x: 20, lift: 0, pitch: 0 },
  backFoot: { x: -40, lift: 0, pitch: 0 },
};

/**
 * Creates a pose from the ready pose.
 *
 * @param changes - What differs.
 * @returns The pose.
 */
function pose(changes: Partial<Pose>): Pose {
  return { ...READY, ...changes };
}

const LOW: Partial<Pose> = {
  hip: { x: -20, y: 235 },
  lean: 20,
  head: -14,
  frontFoot: { x: 60, lift: 0, pitch: 0 },
  backFoot: { x: -90, lift: 0, pitch: 0 },
};
const TUCKED: Partial<Pose> = {
  hip: { x: 0, y: 0 },
  planted: 0,
  frontFoot: { x: 40, lift: 210, pitch: 20 },
  backFoot: { x: -20, lift: 150, pitch: -25 },
};

/** Poses for everything except attacks. */
export const POSES = {
  crouch: pose({ ...LOW, frontArm: { upper: 50, fore: 140 } }),
  leap: pose({ ...TUCKED, lean: 4, frontArm: { upper: 70, fore: 130 } }),
  fall: pose({
    hip: { x: 0, y: 0 },
    planted: 0,
    lean: 12,
    frontArm: { upper: 95, fore: 120 },
    backArm: { upper: -75, fore: -60 },
    frontFoot: { x: 30, lift: 90, pitch: 10 },
    backFoot: { x: -60, lift: 60, pitch: -15 },
  }),
  dash: pose({
    hip: { x: 60, y: 130 },
    lean: 26,
    head: -16,
    frontArm: { upper: 30, fore: 110 },
    backArm: { upper: -70, fore: -45 },
    frontFoot: { x: 150, lift: 30, pitch: 12 },
    backFoot: { x: -190, lift: 40, pitch: -40 },
  }),
  backdash: pose({
    hip: { x: -50, y: 110 },
    lean: -12,
    frontArm: { upper: 60, fore: 130 },
    frontFoot: { x: 90, lift: 60, pitch: 15 },
    backFoot: { x: -140, lift: 10, pitch: 0 },
  }),
  guard: pose({
    hip: { x: -45, y: 95 },
    lean: -7,
    head: 8,
    frontArm: { upper: 72, fore: 168 },
    backArm: { upper: 55, fore: 150 },
  }),
  lowGuard: pose({
    ...LOW,
    lean: 4,
    head: 4,
    frontArm: { upper: 74, fore: 165 },
    backArm: { upper: 50, fore: 150 },
  }),
  hurt: pose({
    hip: { x: -60, y: 80 },
    lean: -22,
    head: -16,
    frontArm: { upper: 25, fore: 65 },
    backArm: { upper: -55, fore: -10 },
  }),
  lowHurt: pose({
    ...LOW,
    lean: -10,
    head: -18,
    frontArm: { upper: 30, fore: 60 },
    backArm: { upper: -50, fore: 0 },
  }),
  launched: pose({
    hip: { x: 0, y: -60 },
    planted: 0,
    spin: -62,
    lean: 16,
    head: 14,
    frontArm: { upper: 75, fore: 95 },
    backArm: { upper: 40, fore: 80 },
    frontFoot: { x: 110, lift: 120, pitch: 30 },
    backFoot: { x: 60, lift: 60, pitch: 20 },
  }),
  down: pose({
    hip: { x: 60, y: 430 },
    planted: 0,
    spin: -92,
    lean: 0,
    head: 0,
    frontArm: { upper: 40, fore: 15 },
    backArm: { upper: -25, fore: -10 },
    frontFoot: { x: -10, lift: 30, pitch: 5 },
    backFoot: { x: 0, lift: 0, pitch: 0 },
  }),
  rise: pose({ ...LOW, lean: 34, frontArm: { upper: 20, fore: 20 } }),
  victory: pose({
    hip: { x: 0, y: 25 },
    lean: -5,
    head: -4,
    frontArm: { upper: 158, fore: 176 },
    backArm: { upper: -40, fore: 40 },
  }),
} as const satisfies Record<string, Pose>;

const FIST_BACK: Arm = { upper: -62, fore: -25 };
const STRAIGHT: Arm = { upper: 90, fore: 90 };

const NORMAL_ATTACKS: Readonly<Record<Exclude<MoveId, "shot" | "rising" | "rush" | "super">, AttackPoses>> =
  {
    lightPunch: {
      windup: pose({ lean: 0, frontArm: { upper: 5, fore: 105 } }),
      strike: pose({ hip: { x: 25, y: 75 }, lean: 13, frontArm: STRAIGHT }),
    },
    heavyPunch: {
      windup: pose({ hip: { x: -70, y: 105 }, lean: -14, frontArm: FIST_BACK }),
      strike: pose({
        hip: { x: 85, y: 115 },
        lean: 24,
        head: -12,
        frontArm: { upper: 92, fore: 88 },
        backArm: { upper: -70, fore: -20 },
        frontFoot: { x: 130, lift: 0, pitch: 0 },
        backFoot: { x: -70, lift: 20, pitch: -25 },
      }),
    },
    lightKick: {
      windup: pose({ lean: -4, frontFoot: { x: 90, lift: 210, pitch: 10 } }),
      strike: pose({
        hip: { x: 25, y: 45 },
        lean: -14,
        frontFoot: { x: 390, lift: 330, pitch: 78 },
      }),
    },
    heavyKick: {
      windup: pose({
        hip: { x: -30, y: 90 },
        lean: 14,
        frontArm: { upper: 70, fore: 130 },
        frontFoot: { x: 40, lift: 260, pitch: -10 },
      }),
      strike: pose({
        hip: { x: 40, y: 10 },
        lean: -30,
        head: 14,
        frontArm: { upper: -10, fore: 30 },
        backArm: { upper: -70, fore: -40 },
        frontFoot: { x: 370, lift: 640, pitch: 112 },
        backFoot: { x: 10, lift: 0, pitch: 0 },
      }),
    },
    crouchPunch: {
      windup: pose({ ...LOW, frontArm: { upper: 0, fore: 100 } }),
      strike: pose({ ...LOW, hip: { x: 15, y: 230 }, lean: 24, frontArm: STRAIGHT }),
    },
    uppercut: {
      windup: pose({ ...LOW, lean: 30, frontArm: { upper: -35, fore: 25 } }),
      strike: pose({
        hip: { x: 45, y: -10 },
        lean: -10,
        head: -10,
        frontArm: { upper: 148, fore: 176 },
        backArm: { upper: -35, fore: 20 },
        backFoot: { x: 10, lift: 40, pitch: -30 },
      }),
    },
    lowKick: {
      windup: pose({ ...LOW, frontFoot: { x: 80, lift: 90, pitch: 20 } }),
      strike: pose({ ...LOW, lean: -4, frontFoot: { x: 390, lift: 45, pitch: 66 } }),
    },
    sweep: {
      windup: pose({ ...LOW, lean: 36, frontFoot: { x: -40, lift: 60, pitch: -10 } }),
      strike: pose({
        ...LOW,
        hip: { x: 10, y: 290 },
        lean: -26,
        head: 14,
        backArm: { upper: -50, fore: -10 },
        frontFoot: { x: 470, lift: 30, pitch: 78 },
        backFoot: { x: -60, lift: 0, pitch: 0 },
      }),
    },
    airPunch: {
      windup: pose({ ...TUCKED, lean: 0, frontArm: { upper: 130, fore: 160 } }),
      strike: pose({ ...TUCKED, lean: 28, frontArm: { upper: 66, fore: 52 } }),
    },
    airKick: {
      windup: pose({ ...TUCKED, lean: 8 }),
      strike: pose({
        ...TUCKED,
        lean: -16,
        backArm: { upper: -80, fore: -60 },
        frontFoot: { x: 360, lift: 200, pitch: 58 },
        backFoot: { x: 60, lift: 270, pitch: -20 },
      }),
    },
    airSlam: {
      // A forward somersault that ends in an overhead blow.
      windup: pose({ ...TUCKED, spin: 120, lean: 10, frontArm: { upper: 170, fore: 185 } }),
      strike: pose({
        ...TUCKED,
        spin: 385,
        lean: 24,
        frontArm: { upper: 52, fore: 30 },
        backArm: { upper: -80, fore: -60 },
        frontFoot: { x: 90, lift: 190, pitch: 30 },
        backFoot: { x: -90, lift: 230, pitch: -40 },
      }),
    },
    throw: {
      windup: pose({ hip: { x: 40, y: 80 }, lean: 16, frontArm: { upper: 80, fore: 95 } }),
      strike: pose({
        hip: { x: 50, y: 70 },
        lean: 26,
        frontArm: { upper: 118, fore: 92 },
        backArm: { upper: 80, fore: 95 },
        frontFoot: { x: 110, lift: 0, pitch: 0 },
      }),
    },
  };

const PUSH_OUT: AttackPoses = {
  windup: pose({
    hip: { x: -60, y: 130 },
    lean: -12,
    frontArm: { upper: -40, fore: 40 },
    backArm: { upper: -60, fore: 10 },
  }),
  strike: pose({
    hip: { x: 60, y: 130 },
    lean: 20,
    head: -12,
    frontArm: { upper: 88, fore: 91 },
    backArm: { upper: 82, fore: 88 },
    frontFoot: { x: 120, lift: 0, pitch: 0 },
    backFoot: { x: -80, lift: 0, pitch: -10 },
  }),
};
const RISE_UP: AttackPoses = {
  windup: pose({ ...LOW, lean: 34, frontArm: { upper: -40, fore: 20 } }),
  strike: pose({
    ...TUCKED,
    lean: -8,
    head: -12,
    frontArm: { upper: 166, fore: 180 },
    backArm: { upper: -30, fore: 20 },
    frontFoot: { x: 70, lift: 270, pitch: 20 },
    backFoot: { x: -10, lift: 30, pitch: -30 },
  }),
};
const FLYING_KICK: AttackPoses = {
  windup: pose({ ...LOW, lean: 30, backArm: { upper: -60, fore: -30 } }),
  strike: pose({
    hip: { x: 30, y: 0 },
    planted: 0,
    lean: -24,
    head: 12,
    frontArm: { upper: 20, fore: 60 },
    backArm: { upper: -85, fore: -70 },
    frontFoot: { x: 420, lift: 420, pitch: 88 },
    backFoot: { x: 90, lift: 260, pitch: -10 },
  }),
};
const SLAM: AttackPoses = {
  windup: pose({ hip: { x: -30, y: 30 }, lean: -14, frontArm: { upper: 160, fore: 178 } }),
  strike: pose({
    hip: { x: 50, y: 170 },
    lean: 32,
    head: -20,
    frontArm: { upper: 62, fore: 22 },
    backArm: { upper: -70, fore: -50 },
    frontFoot: { x: 110, lift: 0, pitch: 0 },
    backFoot: { x: -80, lift: 0, pitch: -10 },
  }),
};

const POWERS: Readonly<Record<HeroId, Record<"shot" | "rising" | "rush" | "super", AttackPoses>>> =
  {
    rudro: {
      shot: PUSH_OUT,
      rising: RISE_UP,
      rush: FLYING_KICK,
      super: {
        windup: pose({
          hip: { x: -120, y: 170 },
          lean: -20,
          head: 10,
          frontArm: { upper: -78, fore: -70 },
          backArm: { upper: 50, fore: 90 },
          frontFoot: { x: 90, lift: 0, pitch: 0 },
          backFoot: { x: -120, lift: 0, pitch: 0 },
        }),
        strike: pose({
          hip: { x: 90, y: 190 },
          lean: 34,
          head: -22,
          frontArm: { upper: 94, fore: 90 },
          backArm: { upper: -90, fore: -80 },
          frontFoot: { x: 190, lift: 0, pitch: 0 },
          backFoot: { x: -230, lift: 40, pitch: -45 },
        }),
      },
    },
    tushar: {
      shot: PUSH_OUT,
      rising: SLAM,
      rush: {
        windup: pose({ ...LOW, lean: 26 }),
        strike: pose({
          hip: { x: -40, y: 300 },
          lean: -34,
          head: 20,
          frontArm: { upper: 40, fore: 80 },
          backArm: { upper: -60, fore: -30 },
          frontFoot: { x: 400, lift: 20, pitch: 70 },
          backFoot: { x: 200, lift: 0, pitch: 40 },
        }),
      },
      super: SLAM,
    },
    bijli: {
      shot: PUSH_OUT,
      rising: RISE_UP,
      rush: {
        windup: POSES.dash,
        strike: pose({
          hip: { x: 70, y: 110 },
          lean: 40,
          head: -28,
          frontArm: STRAIGHT,
          backArm: { upper: -95, fore: -88 },
          frontFoot: { x: 170, lift: 60, pitch: 20 },
          backFoot: { x: -260, lift: 120, pitch: -60 },
        }),
      },
      super: PUSH_OUT,
    },
  };

/**
 * Finds the poses of an attack.
 *
 * @param heroId - The attacking hero.
 * @param moveId - The attack.
 * @returns Its poses.
 */
export function getAttackPoses(heroId: HeroId, moveId: MoveId): AttackPoses {
  switch (moveId) {
    case "shot":
    case "rising":
    case "rush":
    case "super":
      return POWERS[heroId][moveId];
    default:
      return NORMAL_ATTACKS[moveId];
  }
}

/**
 * Moves one pose part of the way towards another.
 *
 * @param from - The pose to start from.
 * @param to - The pose to go to.
 * @param share - How far: 0 stays, 1 arrives.
 * @returns The pose in between.
 */
export function blend(from: Pose, to: Pose, share: number): Pose {
  const mix = (a: number, b: number) => a + (b - a) * share;
  const mixArm = (a: Arm, b: Arm) => ({ upper: mix(a.upper, b.upper), fore: mix(a.fore, b.fore) });
  const mixFoot = (a: Foot, b: Foot) => ({
    x: mix(a.x, b.x),
    lift: mix(a.lift, b.lift),
    pitch: mix(a.pitch, b.pitch),
  });
  return {
    hip: { x: mix(from.hip.x, to.hip.x), y: mix(from.hip.y, to.hip.y) },
    lean: mix(from.lean, to.lean),
    head: mix(from.head, to.head),
    spin: mix(from.spin, to.spin),
    planted: mix(from.planted, to.planted),
    frontArm: mixArm(from.frontArm, to.frontArm),
    backArm: mixArm(from.backArm, to.backArm),
    frontFoot: mixFoot(from.frontFoot, to.frontFoot),
    backFoot: mixFoot(from.backFoot, to.backFoot),
  };
}
