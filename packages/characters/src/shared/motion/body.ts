import type { Pose } from "../../pose";
import type { ArtSpec, JointSpec, Role } from "../../rig-spec";
import type { SourcePose } from "./source-clip";

/** The reference fighter's legs: hip to ankle when stretched, and ankle to ground. */
export const REFERENCE = { leg: 168, ankle: 22 };
/** Between these leans backwards, in degrees, the legs begin to fall with the body. */
const FALLING = { from: 25, to: 75 };

/** Where the lower half of a body is in one pose. */
export type Stance = Pick<Pose, "hip" | "spin" | "planted" | "frontFoot" | "backFoot">;

/** How a character is carried: by legs, or through the air. */
export interface Footing {
  /** How much larger the character is than the reference fighter. */
  scale: number;
  /**
   * Places hips and feet.
   *
   * @param source - The pose of the reference fighter.
   * @param lean - The lean of the upper body in degrees.
   * @returns Hips and feet.
   */
  place: (source: SourcePose, lean: number) => Stance;
}

/**
 * Finds a joint and everything on the way to it.
 *
 * @param joints - Where to look.
 * @param role - The body part.
 * @returns The joint, or null when the character has no such part.
 */
export function findJoint(joints: readonly (ArtSpec | JointSpec)[], role: Role): JointSpec | null {
  for (const joint of joints) {
    if (!("children" in joint)) continue;
    const found = joint.role === role ? joint : findJoint(joint.children, role);
    if (found) return found;
  }
  return null;
}

/**
 * Finds how much of a lean belongs to the whole body. Someone who falls on
 * their back turns with hips and clothes, not only above the belt.
 *
 * @param lean - The lean in degrees.
 * @returns The turn of the whole body in degrees.
 */
export function getSpin(lean: number): number {
  const share = Math.min(1, Math.max(0, (-lean - FALLING.from) / (FALLING.to - FALLING.from)));
  return lean * share * share * (3 - 2 * share);
}
