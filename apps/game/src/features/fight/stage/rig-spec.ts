import type { Point } from "./matrix";

/** The parts of a hero that move. "Front" is the side nearer the opponent. */
export type Role =
  | "trunk"
  | "hips"
  | "head"
  | "cloth"
  | "frontArm"
  | "frontHand"
  | "frontChain"
  | "backArm"
  | "backHand"
  | "backChain"
  | "frontThigh"
  | "frontShin"
  | "frontFoot"
  | "backThigh"
  | "backShin"
  | "backFoot";

/** A piece of a hero's picture, and where it sits in its joint. */
export interface ArtSpec {
  /** Position on the hero's sheet, in pixels. */
  x: number;
  /** Position on the hero's sheet, in pixels. */
  y: number;
  /** Width on the sheet, in pixels. */
  width: number;
  /** Height on the sheet, in pixels. */
  height: number;
  /** Where the left edge sits in the joint, in units of the hero. */
  left: number;
  /** Where the top edge sits in the joint, in units of the hero. */
  top: number;
}

/** A group of pieces that turns around its own origin. Limbs point down at rest. */
export interface JointSpec {
  /** The body part, or null when it is held by its parent at a fixed angle. */
  role: Role | null;
  /** Shift from the parent. */
  x: number;
  /** Shift from the parent. */
  y: number;
  /** The fixed angle in degrees, for a weapon in a hand. */
  angle?: number;
  /** How far cloth hangs down, so it can fold before it reaches the ground. */
  length?: number;
  /** Pieces and joints, from back to front. */
  children: readonly (ArtSpec | JointSpec)[];
}

/** A hero taken apart like a paper puppet. All heroes face right. */
export interface RigSpec {
  /** Height of the ground. */
  ground: number;
  /** The middle of the hips. */
  pelvis: Point;
  /** What each hand strikes with, measured from its elbow. */
  hands: Readonly<Record<"front" | "back", Point>>;
  /** Where the ankles are when the hero just stands. */
  ankles: Readonly<Record<"front" | "back", Point>>;
  /** Length of a gown or a tail of smoke, for heroes without legs. */
  straightLeg?: number;
  /** The outermost groups, from back to front. */
  joints: readonly JointSpec[];
}
