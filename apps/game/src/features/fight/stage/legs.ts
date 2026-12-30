import type { Point } from "./matrix";
import { clamp } from "./numbers";
import type { Art, Joint, RigArt } from "./rig-loader";
import type { Role } from "@The-Last-Worldguard/characters";

/** The two legs. "Front" is the side nearer the opponent. */
export type LegName = "front" | "back";

/** Where a leg bends, in units of the hero. */
export interface Leg {
  /** Length from hip to knee. */
  thigh: number;
  /** Length from knee to ankle. Zero for legs without a knee. */
  shin: number;
}

/** A leg without a knee never gets shorter than this. */
const MIN_LEG_SHARE = 0.55;

/**
 * Finds a joint in a hero.
 *
 * @param pieces - Where to look.
 * @param role - The body part.
 * @returns The joint, or undefined when the hero has no such part.
 */
export function findJoint(pieces: readonly (Art | Joint)[], role: Role): Joint | undefined {
  for (const piece of pieces) {
    if ("canvas" in piece) continue;
    const found = piece.role === role ? piece : findJoint(piece.children, role);
    if (found) return found;
  }
  return undefined;
}

/**
 * Measures a leg.
 *
 * @param rig - The hero.
 * @param name - Which leg.
 * @returns Its lengths.
 */
export function measureLeg({ joints, spec }: RigArt, name: LegName): Leg {
  if (spec.straightLeg) return { thigh: spec.straightLeg, shin: 0 };
  return {
    thigh: findJoint(joints, `${name}Shin`)?.y ?? 0,
    shin: findJoint(joints, `${name}Foot`)?.y ?? 0,
  };
}

/**
 * Bends a leg so that its ankle reaches a point.
 *
 * @param leg - The leg.
 * @param hip - Where it starts.
 * @param ankle - Where it should end.
 * @returns The directions of both halves, and how much a leg without a knee shrinks.
 */
export function bendLeg(
  { thigh, shin }: Leg,
  hip: Point,
  ankle: Point,
): { thigh: Point; shin: Point; stretch: number } {
  const dx = ankle.x - hip.x;
  const dy = ankle.y - hip.y;
  const distance = Math.max(1, Math.hypot(dx, dy));
  if (shin === 0) {
    const direction = { x: dx / distance, y: dy / distance };
    const stretch = clamp(distance / thigh, MIN_LEG_SHARE, 1.05);
    return { thigh: direction, shin: direction, stretch };
  }
  const reach = Math.min(distance, (thigh + shin) * 0.999);
  const cosine = (thigh ** 2 + reach ** 2 - shin ** 2) / (2 * thigh * reach);
  // Knees always bend towards the opponent.
  const angle = Math.atan2(dx, dy) + Math.acos(clamp(cosine, -1, 1));
  const first = { x: Math.sin(angle), y: Math.cos(angle) };
  const scale = reach / distance;
  const second = { x: dx * scale - first.x * thigh, y: dy * scale - first.y * thigh };
  return { thigh: first, shin: second, stretch: 1 };
}
