import {
  aim,
  apply,
  IDENTITY,
  multiply,
  toRadians,
  transform,
  type Matrix,
  type Point,
} from "./matrix";
import type { Arm, Pose } from "./poses";
import type { Art, Joint, RigArt } from "./rig-loader";
import type { RigSpec, Role } from "./rig-spec";

/** A picture and where it belongs. */
export interface PlacedArt {
  /** The picture. */
  art: Art;
  /** Its place in the arena. */
  matrix: Matrix;
}

/** The parts effects can stick to. */
export type Tip = "frontHand" | "backHand" | "frontFoot" | "backFoot" | "chest";

/** A hero in one pose. */
export interface Figure {
  /** Every picture, from back to front. */
  pieces: PlacedArt[];
  /** Where hands, feet and chest are in the arena. */
  tips: Record<Tip, Point>;
}

/** Where a leg bends, in units of the hero. */
interface Leg {
  /** Length from hip to knee. */
  thigh: number;
  /** Length from knee to ankle. Zero for legs without a knee. */
  shin: number;
}

type LegName = "front" | "back";

/** Turns a drawing into poses. */
export type Puppet = (pose: Pose, place: Matrix) => Figure;

const TOE: Point = { x: 60, y: 120 };
/** The middle of the body, measured from the hips. */
const CHEST: Point = { x: 0, y: -270 };
/** A leg without a knee never gets shorter than this. */
const MIN_LEG_SHARE = 0.55;
/** Cloth never folds to less than this. */
const MIN_CLOTH_SHARE = 0.5;
/** From this turn on, in degrees, a body no longer counts as upright. */
const UPRIGHT = 45;
/** A chain hangs straight down when the elbow is bent this far, in degrees. */
const CHAIN_BEND = 70;

/**
 * Finds the direction of an angle in a pose: 0 is down, 90 is forwards.
 *
 * @param degrees - The angle.
 * @returns The direction.
 */
function toDirection(degrees: number): Point {
  const angle = toRadians(degrees);
  return { x: Math.sin(angle), y: Math.cos(angle) };
}

/**
 * Finds a joint in a hero.
 *
 * @param pieces - Where to look.
 * @param role - The body part.
 * @returns The joint, or undefined when the hero has no such part.
 */
function findJoint(pieces: readonly (Art | Joint)[], role: Role): Joint | undefined {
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
function measureLeg({ joints, spec }: RigArt, name: LegName): Leg {
  if (spec.straightLeg) return { thigh: spec.straightLeg, shin: 0 };
  return {
    thigh: findJoint(joints, `${name}Shin`)?.y ?? 0,
    shin: findJoint(joints, `${name}Foot`)?.y ?? 0,
  };
}

/**
 * Finds the direction of a chain: it hangs from a bent arm and flies out in
 * front of a stretched one, like a whip.
 *
 * @param arm - The arm that holds it.
 * @returns The direction in degrees.
 */
function getChainAngle({ upper, fore }: Arm): number {
  return fore * Math.max(0, 1 - Math.abs(upper - fore) / CHAIN_BEND);
}

/**
 * Finds how far cloth has to fold to stay above the ground.
 *
 * @param spec - The hero.
 * @param top - Height of the point it hangs from.
 * @param length - How far it hangs down.
 * @param spin - Turn of the whole body in degrees. Cloth of a lying body stays flat.
 * @returns The share of its length that is left.
 */
function getFold({ ground }: RigSpec, top: number, length: number, spin: number): number {
  const share = Math.min(1, Math.max(MIN_CLOTH_SHARE, (ground - top) / length));
  return 1 - (1 - share) * Math.max(0, 1 - Math.abs(spin) / UPRIGHT);
}

/**
 * Bends a leg so that its ankle reaches a point.
 *
 * @param leg - The leg.
 * @param hip - Where it starts.
 * @param ankle - Where it should end.
 * @returns The directions of both halves, and how much a leg without a knee shrinks.
 */
function bend(
  { thigh, shin }: Leg,
  hip: Point,
  ankle: Point,
): { thigh: Point; shin: Point; stretch: number } {
  const dx = ankle.x - hip.x;
  const dy = ankle.y - hip.y;
  const distance = Math.max(1, Math.hypot(dx, dy));
  if (shin === 0) {
    const direction = { x: dx / distance, y: dy / distance };
    const stretch = Math.min(1.05, Math.max(MIN_LEG_SHARE, distance / thigh));
    return { thigh: direction, shin: direction, stretch };
  }
  const reach = Math.min(distance, (thigh + shin) * 0.999);
  const cosine = (thigh ** 2 + reach ** 2 - shin ** 2) / (2 * thigh * reach);
  // Knees always bend towards the opponent.
  const angle = Math.atan2(dx, dy) + Math.acos(Math.min(1, Math.max(-1, cosine)));
  const first = { x: Math.sin(angle), y: Math.cos(angle) };
  const scale = reach / distance;
  const second = { x: dx * scale - first.x * thigh, y: dy * scale - first.y * thigh };
  return { thigh: first, shin: second, stretch: 1 };
}

/**
 * Prepares a drawing for animation.
 *
 * @param rig - The drawing taken apart.
 * @returns A function that puts the hero into any pose at any place.
 */
export function createPuppet(rig: RigArt): Puppet {
  const { spec, joints } = rig;
  const legs = { front: measureLeg(rig, "front"), back: measureLeg(rig, "back") };

  return (pose, place) => {
    const pieces: PlacedArt[] = [];
    const origin = { x: 0, y: 0 };
    const tips = {
      frontHand: origin,
      backHand: origin,
      frontFoot: origin,
      backFoot: origin,
      chest: origin,
    };
    const { x: hipX, y: hipY } = pose.hip;
    // Everything is posed around the hips, which is also what flips turn around.
    const { pelvis } = spec;
    const spin = multiply(
      transform(pelvis.x + hipX, pelvis.y + hipY, toRadians(pose.spin)),
      transform(-pelvis.x - hipX, -pelvis.y - hipY),
    );
    const world = multiply(place, spin);
    const shins: Record<LegName, Point> = { front: origin, back: origin };
    const add = (art: Art, matrix: Matrix) =>
      pieces.push({ art, matrix: multiply(world, matrix) });
    const mark = (tip: Tip, matrix: Matrix, point: Point) => {
      tips[tip] = apply(multiply(world, matrix), point);
    };

    const placeJoint = (joint: Joint, parent: Matrix): Matrix => {
      const { role, x, y } = joint;
      const point = (direction: Point, stretch = 1) =>
        multiply(parent, transform(x, y, aim(parent, direction), 1, stretch));
      switch (role) {
        case "hips":
          return multiply(parent, transform(x + hipX, y + hipY, 0));
        case "trunk":
          return multiply(parent, transform(x + hipX, y + hipY, toRadians(pose.lean)));
        case "head":
          return multiply(parent, transform(x, y, toRadians(pose.head)));
        case "cloth":
          return multiply(
            parent,
            transform(x, y, 0, 1, getFold(spec, parent.f, joint.length ?? 1, pose.spin)),
          );
        case "frontChain":
          return point(toDirection(getChainAngle(pose.frontArm)));
        case "backChain":
          return point(toDirection(getChainAngle(pose.backArm)));
        case "frontArm":
        case "backArm":
        case "frontHand":
        case "backHand": {
          const arm = role.startsWith("front") ? pose.frontArm : pose.backArm;
          return point(toDirection(role.endsWith("Arm") ? arm.upper : arm.fore));
        }
        case "frontThigh":
        case "backThigh": {
          const name = role === "frontThigh" ? "front" : "back";
          const leg = legs[name];
          const foot = name === "front" ? pose.frontFoot : pose.backFoot;
          const loose = 1 - pose.planted;
          const ankle = {
            x: spec.ankles[name].x + foot.x + hipX * loose,
            y: spec.ankles[name].y - foot.lift + hipY * loose,
          };
          const result = bend(leg, apply(parent, { x, y }), ankle);
          shins[name] = result.shin;
          return point(result.thigh, result.stretch);
        }
        case "frontShin":
          return point(shins.front);
        case "backShin":
          return point(shins.back);
        case "frontFoot":
          return point(toDirection(pose.frontFoot.pitch));
        case "backFoot":
          return point(toDirection(pose.backFoot.pitch));
        case null:
          return multiply(parent, transform(x, y, toRadians(joint.angle ?? 0)));
      }
    };

    const visit = (children: readonly (Art | Joint)[], parent: Matrix) => {
      for (const child of children) {
        if ("canvas" in child) {
          add(child, parent);
          continue;
        }
        const matrix = placeJoint(child, parent);
        const { role } = child;
        if (role === "frontHand" || role === "backHand") {
          mark(role, matrix, spec.hands[role === "frontHand" ? "front" : "back"]);
        } else if (role === "frontFoot" || role === "backFoot") {
          mark(role, matrix, TOE);
        } else if (spec.straightLeg && role === "frontThigh") {
          // The hem stands in for both feet.
          mark("frontFoot", matrix, { x: TOE.x, y: spec.straightLeg });
          mark("backFoot", matrix, { x: -TOE.x, y: spec.straightLeg });
        } else if (role === "trunk") {
          mark("chest", matrix, CHEST);
        }
        visit(child.children, matrix);
      }
    };
    visit(joints, IDENTITY);
    return { pieces, tips };
  };
}
