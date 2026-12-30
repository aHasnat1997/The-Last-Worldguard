import type { Foot, Pose } from "../../pose";
import type { ArtSpec, RigSpec } from "../../rig-spec";
import { findJoint, getSpin, REFERENCE, type Footing, type Stance } from "./body";
import type { SourcePose } from "./source-clip";

/** Legs reach this share of their length before the hips have to stay lower. */
const REACH = 0.995;
/** Transparent edge around the picture of a foot, in units of the drawing. */
const FOOT_EDGE = 10;
/** Pixels on a sheet per unit of the drawing. */
export const TEXTURE_SCALE = 0.62;

/** A character's leg and foot. Lengths are in units of the drawing. */
interface Leg {
  /** Hip joint, compared with the middle of the hips. */
  hip: { x: number; y: number };
  /** Hip to ankle when stretched. */
  length: number;
  /** Ankle in the drawing, compared with the middle of the hips. */
  ankle: { x: number; y: number };
  /** Ankle to the ground. */
  depth: number;
  /** Ankle to the tip of the toes. */
  toe: number;
  /** Ankle to the end of the heel. Negative, because it is behind. */
  heel: number;
}

/**
 * Measures a leg.
 *
 * @param spec - The character.
 * @param side - Which leg.
 * @returns Its lengths.
 */
function measureLeg({ joints, pelvis, ankles, ground }: RigSpec, side: "front" | "back"): Leg {
  const thigh = findJoint(joints, `${side}Thigh`);
  const shin = findJoint(joints, `${side}Shin`);
  const foot = findJoint(joints, `${side}Foot`);
  const picture = foot?.children.find((child): child is ArtSpec => "left" in child);
  if (!thigh || !shin || !foot || !picture) throw new Error("Only characters with legs can walk.");
  const ankle = ankles[side];
  return {
    hip: { x: thigh.x, y: thigh.y },
    length: shin.y + foot.y,
    ankle: { x: ankle.x - pelvis.x, y: ankle.y - pelvis.y },
    depth: ground - ankle.y,
    heel: picture.left + FOOT_EDGE,
    toe: picture.left + picture.width / TEXTURE_SCALE - FOOT_EDGE,
  };
}

/**
 * Puts a foot on the ground. A lifted heel turns the foot over its toes, and
 * lifted toes over its heel, so whatever touches the ground stays in place.
 *
 * @param leg - The character's leg.
 * @param x - Where the foot stands when it is flat.
 * @param height - How far it is above the ground.
 * @param angle - Positive lifts the heel, negative the toes.
 * @returns The foot.
 */
function placeFoot({ ankle, depth, heel, toe }: Leg, x: number, height: number, angle: number): Foot {
  const pivot = angle >= 0 ? toe : heel;
  const turn = (angle * Math.PI) / 180;
  const shift = pivot - pivot * Math.cos(turn) + depth * Math.sin(turn);
  const rise = pivot * Math.sin(turn) + depth * Math.cos(turn) - depth;
  return { x: x + shift - ankle.x, lift: height + rise, pitch: -angle };
}

/**
 * Finds how high the hips can be while a leg stands on the ground. Characters
 * whose legs differ in length would lift a foot otherwise.
 *
 * @param leg - The character's leg.
 * @param foot - Its foot.
 * @param x - The shift of the hips.
 * @returns The highest place. Smaller is higher.
 */
function getHighest({ ankle, hip, length }: Leg, foot: Foot, x: number): number {
  const across = ankle.x + foot.x - x - hip.x;
  const down = Math.sqrt(Math.max(0, (length * REACH) ** 2 - across ** 2));
  return ankle.y - foot.lift - hip.y - down;
}

/**
 * Describes a foot as seen by a body that is turned around its hips, so that
 * the foot stays where it is.
 *
 * @param leg - The character's leg.
 * @param foot - The foot.
 * @param hip - The shift of the hips.
 * @param spin - The turn of the whole body in degrees.
 * @returns The same foot, before the turn.
 */
function turnBack({ ankle }: Leg, { x, lift, pitch }: Foot, hip: Pose["hip"], spin: number): Foot {
  const turn = (-spin * Math.PI) / 180;
  const across = ankle.x + x - hip.x;
  const down = ankle.y - lift - hip.y;
  return {
    x: across * Math.cos(turn) - down * Math.sin(turn) + hip.x - ankle.x,
    lift: ankle.y - (across * Math.sin(turn) + down * Math.cos(turn) + hip.y),
    pitch: pitch + spin,
  };
}

/**
 * Creates the footing of a character who stands on two legs. Lengths are
 * measured in legs, so the character's proportions never change.
 *
 * @param spec - The character.
 * @returns The footing.
 */
export function createLegs(spec: RigSpec): Footing {
  const front = measureLeg(spec, "front");
  const back = measureLeg(spec, "back");
  const scale = (front.length + back.length) / 2 / REFERENCE.leg;
  const place = (source: SourcePose, lean: number): Stance => {
    const hipHeight = (source.ph - REFERENCE.ankle) * scale;
    const hip = { x: source.px * scale, y: front.ankle.y - front.hip.y - hipHeight };
    const spin = getSpin(lean);
    const feet = {
      front: placeFoot(front, source.fx * scale, source.fy * scale, source.fa),
      back: placeFoot(back, source.nx * scale, source.ny * scale, source.na),
    };
    if (spin === 0 && source.fy === 0) hip.y = Math.max(hip.y, getHighest(front, feet.front, hip.x));
    if (spin === 0 && source.ny === 0) hip.y = Math.max(hip.y, getHighest(back, feet.back, hip.x));
    return {
      hip,
      spin,
      planted: 1,
      frontFoot: turnBack(front, feet.front, hip, spin),
      backFoot: turnBack(back, feet.back, hip, spin),
    };
  };
  return { scale, place };
}
