import {
  GOWN_TUCK,
  TEXTURE_SCALE,
  type Arm,
  type Pose,
  type RigSpec,
  type Role,
} from "@The-Last-Worldguard/characters";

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
import type { Art, Joint, RigArt } from "./rig-loader";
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

/** The parts effects can stick to. A hand means the end of its weapon, the fist never does. */
export type Tip = "frontHand" | "frontFist" | "backHand" | "frontFoot" | "backFoot" | "chest";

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

/**
 * Turns a drawing into poses.
 *
 * @param pose - The pose.
 * @param floor - Where the ground is, in units of the hero. Lower than the feet during a jump.
 */
export type Puppet = (pose: Pose, floor: number) => PosedFigure;

const TOE: Point = { x: 60, y: 120 };
/** The middle of the body, measured from the hips. */
const CHEST: Point = { x: 0, y: -270 };
/** Transparent edge around pictures, in units of the drawing. */
const ART_EDGE = 10;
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
 * Finds the weapon in the front hand.
 *
 * @param joints - The hero.
 * @returns The weapon, or undefined for empty hands.
 */
function findWeapon(joints: readonly Joint[]): Joint | undefined {
  return findJoint(joints, "frontHand")?.children.find(
    (child): child is Joint => "children" in child && child.role === null,
  );
}

/**
 * Finds the part of a weapon that strikes, seen from the hand that holds it.
 *
 * @param weapon - The weapon.
 * @param point - The same part, seen from the elbow.
 * @returns Its place.
 */
function getStrikePoint({ x, y, angle = 0 }: Joint, point: Point): Point {
  return apply(transform(0, 0, toRadians(-angle)), { x: point.x - x, y: point.y - y });
}

/**
 * Finds both ends of a weapon, seen from the hand. Weapons point down at rest,
 * and a staff also reaches up.
 *
 * @param weapon - The weapon.
 * @returns The distances.
 */
function getEnds({ children }: Joint): number[] {
  const pictures = children.filter((child): child is Art => "canvas" in child);
  const bottoms = pictures.map(({ top, canvas }) => top + canvas.height / TEXTURE_SCALE - ART_EDGE);
  const tops = pictures.map(({ top }) => top + ART_EDGE);
  return [Math.max(0, ...bottoms), Math.min(0, ...tops)];
}

/**
 * Turns a weapon in the hand, so that it lies on the ground instead of in it.
 *
 * @param weapon - Where the weapon is.
 * @param length - How far the end reaches, as in {@link getEnds}.
 * @param floor - Where the ground is.
 * @param world - The turn of the whole body.
 * @returns Where it can be.
 */
function keepAbove(weapon: Matrix, length: number, floor: number, world: Matrix): Matrix {
  const hand = apply(world, { x: weapon.e, y: weapon.f });
  const end = apply(multiply(world, weapon), { x: 0, y: length });
  if (end.y <= floor) return weapon;
  const across = end.x - hand.x;
  const reach = Math.hypot(across, end.y - hand.y);
  const down = Math.min(reach, Math.max(0, floor - hand.y));
  const side = Math.sqrt(reach ** 2 - down ** 2) * (across < 0 ? -1 : 1);
  const turn = Math.atan2(down, side) - Math.atan2(end.y - hand.y, across);
  return multiply(weapon, transform(0, 0, turn));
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
  const weapon = findWeapon(joints);
  const strike = weapon && getStrikePoint(weapon, spec.hands.front);
  // A gown cannot pull up its knees.
  const tuck = spec.straightLeg ? GOWN_TUCK : 1;

  return (pose, floor) => {
    const pieces: PlacedArt[] = [];
    const origin = { x: 0, y: 0 };
    const tips = {
      frontHand: origin,
      frontFist: origin,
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
          return point(toDirection(pose.frontArm.fore), pose.stretch.frontArm);
        case "backHand":
          return point(toDirection(pose.backArm.fore), pose.stretch.backArm);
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
          const isFront = holder === "frontHand";
          const grip = isFront ? pose.grip : 0;
          // Arms stretch in a punch, weapons do not.
          const stretch = isFront ? pose.stretch.frontArm : 1;
          const hand = multiply(parent, transform(x, y, 0, 1, 1 / stretch));
          const matrix = multiply(hand, transform(0, 0, toRadians((joint.angle ?? 0) + grip)));
          if (!isFront) return matrix;
          return getEnds(joint).reduce((held, end) => keepAbove(held, end, floor, world), matrix);
        }
      }
    };

    const markTips = (role: Role | null, matrix: Matrix) => {
      if (role === "frontHand" || role === "backHand") {
        // A weapon marks its own end, because it can turn in the hand.
        if (role === "backHand") mark(role, matrix, spec.hands.back);
        else if (!weapon) mark(role, matrix, spec.hands.front);
        if (role === "frontHand") mark("frontFist", matrix, weapon ?? spec.hands.front);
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
      if (joint === weapon && strike) mark("frontHand", matrix, strike);
      // A stretched chest moves head and arms along without changing their size.
      const height = joint.role === "trunk" ? pose.stretch.body : 1;
      const children = joint.children.map((child) =>
        "canvas" in child
          ? child
          : placeAll(height === 1 ? child : { ...child, y: child.y * height }, matrix, joint.role),
      );
      return {
        joint,
        matrix: height === 1 ? matrix : multiply(matrix, transform(0, 0, 0, 1, height)),
        turned: getTurnBetween(parent, matrix),
        children,
      };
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
