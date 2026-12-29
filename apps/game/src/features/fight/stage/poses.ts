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
  /**
   * How far shoulders and hips turn out of the picture, in radians. Positive
   * brings the front side forwards, as at the end of a punch.
   */
  turn: { chest: number; hips: number };
  /** Air in the chest, from -1 to 1. Wings follow it, also beyond that: high up or beaten down. */
  breath: number;
  /** Weapon in the front hand, in degrees. It lags behind a quick arm. */
  grip: number;
  /** How close together the feet are: 0 as drawn, 1 both under the hips. */
  gather: number;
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
  turn: { chest: 0, hips: 0 },
  breath: 0,
  grip: 0,
  gather: 0,
};

/**
 * Creates a pose from the ready pose.
 *
 * @param changes - What differs.
 * @returns The pose.
 */
export function pose(changes: Partial<Pose>): Pose {
  return { ...READY, ...changes };
}

/** What crouching changes. */
export const LOW: Partial<Pose> = {
  hip: { x: -20, y: 235 },
  lean: 20,
  head: -14,
  frontFoot: { x: 60, lift: 0, pitch: 0 },
  backFoot: { x: -90, lift: 0, pitch: 0 },
};
/** What being in the air changes. */
export const TUCKED: Partial<Pose> = {
  hip: { x: 0, y: 0 },
  planted: 0,
  frontFoot: { x: 40, lift: 210, pitch: 20 },
  backFoot: { x: -20, lift: 150, pitch: -25 },
};

/** Poses for everything except attacks. */
export const POSES = {
  crouch: pose({ ...LOW, frontArm: { upper: 50, fore: 140 } }),
  leap: pose({
    hip: { x: 0, y: -20 },
    planted: 0,
    lean: 10,
    head: -14,
    frontArm: { upper: 105, fore: 150 },
    backArm: { upper: -50, fore: 10 },
    frontFoot: { x: 20, lift: 190, pitch: 10 },
    backFoot: { x: -50, lift: -20, pitch: -50 },
    gather: 0.35,
    turn: { chest: 0.25, hips: -0.2 },
    breath: -5,
  }),
  tuck: pose({
    ...TUCKED,
    lean: 16,
    frontArm: { upper: 80, fore: 125 },
    backArm: { upper: -60, fore: 20 },
    frontFoot: { x: 30, lift: 290, pitch: 5 },
    backFoot: { x: -10, lift: 230, pitch: -35 },
  }),
  fall: pose({
    hip: { x: 0, y: 0 },
    planted: 0,
    lean: 14,
    head: 4,
    frontArm: { upper: 112, fore: 135 },
    backArm: { upper: -95, fore: -70 },
    frontFoot: { x: 40, lift: 70, pitch: 12 },
    backFoot: { x: -50, lift: 20, pitch: -25 },
    breath: 6,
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
  /** Hit in the face: the head flies back and the body follows. */
  hurt: pose({
    hip: { x: -40, y: 75 },
    lean: -24,
    head: -26,
    frontArm: { upper: 30, fore: 55 },
    backArm: { upper: -60, fore: -15 },
    backFoot: { x: -90, lift: 0, pitch: 0 },
    turn: { chest: -0.5, hips: -0.2 },
  }),
  /** Hit in the stomach: the body folds around the blow. */
  winded: pose({
    hip: { x: -100, y: 120 },
    lean: 26,
    head: 24,
    frontArm: { upper: 40, fore: 95 },
    backArm: { upper: 10, fore: 85 },
    frontFoot: { x: 40, lift: 0, pitch: 0 },
    backFoot: { x: -100, lift: 0, pitch: 0 },
    turn: { chest: -0.2, hips: 0 },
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
    frontFoot: { x: 130, lift: 120, pitch: 30 },
    backFoot: { x: 40, lift: 50, pitch: 10 },
    gather: 0.6,
  }),
  down: pose({
    hip: { x: 60, y: 430 },
    planted: 0,
    spin: -92,
    lean: 0,
    head: 0,
    frontArm: { upper: 40, fore: 15 },
    backArm: { upper: -25, fore: -10 },
    frontFoot: { x: -20, lift: 30, pitch: 10 },
    backFoot: { x: -70, lift: 0, pitch: 25 },
    gather: 0.85,
  }),
  /** Pushing off the ground with one hand. */
  push: pose({
    hip: { x: 10, y: 330 },
    planted: 0.6,
    spin: -30,
    lean: 34,
    head: 6,
    frontArm: { upper: 60, fore: 100 },
    backArm: { upper: -30, fore: -5 },
    frontFoot: { x: 60, lift: 0, pitch: 0 },
    backFoot: { x: -20, lift: 0, pitch: -20 },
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
