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
import type { Pose } from "./poses";
import type { Art, Joint, RigArt } from "./rig-loader";
import type { Role } from "./rig-specs";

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

/** Where a leg bends, in units of the drawing. */
interface Leg {
  /** Length from hip to knee. */
  thigh: number;
  /** Length from knee to ankle. Zero for legs without a knee. */
  shin: number;
  /** Where the ankle is in the original drawing. */
  ankle: Point;
}

type LegName = "front" | "back";

/** Turns a drawing into poses. */
export type Puppet = (pose: Pose, place: Matrix) => Figure;

const TOE: Point = { x: 60, y: 120 };
/** The middle of the body, measured from the hips. */
const CHEST: Point = { x: 0, y: -270 };
/** A leg without a knee never gets shorter than this. */
const MIN_LEG_SHARE = 0.55;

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
 * Finds a joint and everything it hangs from.
 *
 * @param pieces - Where to look.
 * @param role - The body part.
 * @returns The chain from the outermost group to the joint.
 */
function findChain(pieces: readonly (Art | Joint)[], role: Role): Joint[] {
  for (const piece of pieces) {
    if ("canvas" in piece) continue;
    if (piece.role === role) return [piece];
    const chain = findChain(piece.children, role);
    if (chain.length > 0) return [piece, ...chain];
  }
  return [];
}

/**
 * Measures a leg in the original drawing.
 *
 * @param rig - The drawing.
 * @param name - Which leg.
 * @returns Its lengths and ankle.
 */
function measureLeg({ joints, spec }: RigArt, name: LegName): Leg {
  const chain = findChain(joints, spec.straightLeg ? `${name}Thigh` : `${name}Foot`);
  const matrix = chain.reduce(
    (parent, { x, y, angle, flip }) => multiply(parent, transform(x, y, toRadians(angle), flip)),
    IDENTITY,
  );
  if (spec.straightLeg) {
    const ankle = apply(matrix, { x: 0, y: spec.straightLeg });
    return { thigh: spec.straightLeg, shin: 0, ankle };
  }
  const [foot, shin] = [chain.at(-1), chain.at(-2)];
  return { thigh: shin?.y ?? 0, shin: foot?.y ?? 0, ankle: apply(matrix, { x: 0, y: 0 }) };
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
      const { role, flip, x, y } = joint;
      const point = (direction: Point, stretch = 1) =>
        multiply(parent, transform(x, y, aim(parent, direction), flip, stretch));
      switch (role) {
        case "hips":
          return multiply(parent, transform(x + hipX, y + hipY, 0, flip));
        case "trunk":
          return multiply(parent, transform(x + hipX, y + hipY, toRadians(pose.lean), flip));
        case "head":
          return multiply(parent, transform(x, y, toRadians(joint.angle + pose.head), flip));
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
            x: leg.ankle.x + foot.x + hipX * loose,
            y: leg.ankle.y - foot.lift + hipY * loose,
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
          return multiply(parent, transform(x, y, toRadians(joint.angle), flip));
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
        } else if (spec.straightLeg && (role === "frontThigh" || role === "backThigh")) {
          const tip = role === "frontThigh" ? "frontFoot" : "backFoot";
          mark(tip, matrix, { x: TOE.x, y: spec.straightLeg + TOE.y / 2 });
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
