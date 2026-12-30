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
  /** Length of the forearms and height of the upper body, compared with the drawing. */
  stretch: { frontArm: number; backArm: number; body: number };
  /** Air in the chest, from -1 to 1. Wings follow it, also beyond that: high up or beaten down. */
  breath: number;
  /** Weapon in the front hand, in degrees. It lags behind a quick arm. */
  grip: number;
  /** How close together the feet are: 0 as drawn, 1 both under the hips. */
  gather: number;
}
