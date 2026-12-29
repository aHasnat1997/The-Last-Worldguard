import type { Shape } from "./bends";
import { bendLeg, findJoint, measureLeg, type LegName } from "./legs";
import {
  aim,
  apply,
  getTurnBetween,
  IDENTITY,
  multiply,
  toRadians,
  transform,
  type Matrix,
  type Point,
} from "./matrix";
import { clamp, mix, smoothstep } from "./numbers";
import type { Arm, Pose } from "./poses";
import type { Art, Joint, RigArt } from "./rig-loader";
import type { RigSpec, Role } from "./rig-spec";
import { BREATH, DRIFT, getShape, getWidth, type PlacedJoint } from "./shapes";

/** A picture, how it bends and where it belongs. */
export interface PlacedArt {
  /** The picture. */
  art: Art;
  /** Its bends, before it is placed. */
  shape: Shape;
  /** Its place in the hero. */
  matrix: Matrix;
}

/** The parts effects can stick to. */
export type Tip = "frontHand" | "backHand" | "frontFoot" | "backFoot" | "chest";

/** A hero in one pose, as effects see them. */
export interface Figure {
  /** Where hands, feet and chest are. */
  tips: Record<Tip, Point>;
}

/** A hero in one pose, ready to be drawn. */
export interface PosedFigure extends Figure {
  /** Every picture, from back to front. */
  pieces: PlacedArt[];
}

/** Turns a drawing into poses. */
export type Puppet = (pose: Pose) => PosedFigure;

const TOE: Point = { x: 60, y: 120 };
/** The middle of the body, measured from the hips. */
const CHEST: Point = { x: 0, y: -270 };
/** Share of the lift of a foot that a gown follows. */
const GOWN_TUCK = 0.3;
/** Cloth never folds to less than this. */
const MIN_CLOTH_SHARE = 0.5;
/** From this turn on, in degrees, a body no longer counts as upright. */
const UPRIGHT = 45;
/** A raised arm takes its shoulder along. */
const SHOULDER = { from: 60, to: 170, lift: 30, reach: 16 };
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
 * Finds the middle between two joints of a pair.
 *
 * @param joints - The hero.
 * @param front - The joint on the front side.
 * @param back - The joint on the back side.
 * @returns Its position across.
 */
function getMiddle(joints: readonly Joint[], front: Role, back: Role): number {
  const first = findJoint(joints, front)?.x ?? 0;
  return (first + (findJoint(joints, back)?.x ?? first)) / 2;
}

/**
 * Prepares a drawing for animation.
 *
 * @param rig - The drawing taken apart.
 * @returns A function that puts the hero into any pose.
 */
export function createPuppet(rig: RigArt): Puppet {
  const { spec, joints } = rig;
  const legs = { front: measureLeg(rig, "front"), back: measureLeg(rig, "back") };
  const shoulders = getMiddle(joints, "frontArm", "backArm");
  const hips = getMiddle(joints, "frontThigh", "backThigh");
  // A gown cannot pull up its knees.
  const tuck = spec.straightLeg ? GOWN_TUCK : 1;

  return (pose) => {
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
    const world = multiply(
      transform(pelvis.x + hipX, pelvis.y + hipY, toRadians(pose.spin)),
      transform(-pelvis.x - hipX, -pelvis.y - hipY),
    );
    const shins: Record<LegName, Point> = { front: origin, back: origin };
    const thighs: Record<LegName, number> = { front: 0, back: 0 };
    const lift = clamp(pose.breath, -1, 1) * BREATH.lift;
    const widths = { chest: getWidth(pose.turn.chest), hips: getWidth(pose.turn.hips) };
    const mark = (tip: Tip, matrix: Matrix, point: Point) => {
      tips[tip] = apply(multiply(world, matrix), point);
    };

    const placeJoint = (joint: Joint, parent: Matrix, holder: Role | null): Matrix => {
      const { role, x, y } = joint;
      const point = (direction: Point, stretch = 1, from: Point = joint) =>
        multiply(parent, transform(from.x, from.y, aim(parent, direction), 1, stretch));
      switch (role) {
        case "hips":
          return multiply(parent, transform(x + hipX, y + hipY, 0));
        case "trunk":
          return multiply(parent, transform(x + hipX, y + hipY, toRadians(pose.lean)));
        case "head":
          return multiply(
            parent,
            transform(x, y - lift, toRadians(pose.head)),
          );
        case "cloth": {
          // What hangs on the back moves against the chest when the body turns.
          const shift = holder === "trunk" ? DRIFT.back * pose.turn.chest : 0;
          const fold = getFold(spec, parent.f, joint.length ?? 1, pose.spin);
          return multiply(parent, transform(x + shift, y, 0, 1, fold));
        }
        case "frontChain":
          return point(toDirection(getChainAngle(pose.frontArm)));
        case "backChain":
          return point(toDirection(getChainAngle(pose.backArm)));
        case "frontArm":
        case "backArm": {
          const { upper } = role === "frontArm" ? pose.frontArm : pose.backArm;
          const raised = smoothstep(SHOULDER.from, SHOULDER.to, upper);
          return point(toDirection(upper), 1, {
            x:
              shoulders +
              (x - shoulders) * widths.chest +
              Math.sin(toRadians(upper)) * SHOULDER.reach,
            y: y - raised * SHOULDER.lift - lift,
          });
        }
        case "frontHand":
          return point(toDirection(pose.frontArm.fore));
        case "backHand":
          return point(toDirection(pose.backArm.fore));
        case "frontThigh":
        case "backThigh": {
          const name = role === "frontThigh" ? "front" : "back";
          const leg = legs[name];
          const foot = name === "front" ? pose.frontFoot : pose.backFoot;
          const loose = 1 - pose.planted;
          const from = { x: hips + (x - hips) * widths.hips, y };
          const ankle = {
            x: mix(spec.ankles[name].x, pelvis.x + from.x, pose.gather) + foot.x + hipX * loose,
            y: spec.ankles[name].y - foot.lift * tuck + hipY * loose,
          };
          const result = bendLeg(leg, apply(parent, from), ankle);
          shins[name] = result.shin;
          const matrix = point(result.thigh, result.stretch, from);
          thighs[name] = getTurnBetween(parent, matrix);
          return matrix;
        }
        case "frontShin":
          return point(shins.front);
        case "backShin":
          return point(shins.back);
        case "frontFoot":
          return point(toDirection(pose.frontFoot.pitch));
        case "backFoot":
          return point(toDirection(pose.backFoot.pitch));
        case null: {
          const grip = holder === "frontHand" ? pose.grip : 0;
          return multiply(parent, transform(x, y, toRadians((joint.angle ?? 0) + grip)));
        }
      }
    };

    const markTips = (role: Role | null, matrix: Matrix) => {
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
    };

    const placeAll = (joint: Joint, parent: Matrix, holder: Role | null): PlacedJoint => {
      const matrix = placeJoint(joint, parent, holder);
      markTips(joint.role, matrix);
      const children = joint.children.map((child) =>
        "canvas" in child ? child : placeAll(child, matrix, joint.role),
      );
      return { joint, matrix, turned: getTurnBetween(parent, matrix), children };
    };

    const collect = (placed: PlacedJoint) => {
      for (const child of placed.children) {
        if ("matrix" in child) {
          collect(child);
          continue;
        }
        const shape = getShape(placed, child, { pose, thighs });
        pieces.push({ art: child, shape, matrix: multiply(world, placed.matrix) });
      }
    };
    // Bends need both neighbors, so every joint is placed before any picture.
    const placed = joints.map((joint) => placeAll(joint, IDENTITY, null));
    placed.forEach(collect);
    return { pieces, tips };
  };
}
