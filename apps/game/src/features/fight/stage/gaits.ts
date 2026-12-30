import type { Foot, Pose } from "@The-Last-Worldguard/characters";

import { HERO_KITS } from "../engine/hero-kits";
import type { HeroId } from "@/types/hero";

import { clamp, smoothstep } from "./numbers";
import { READY } from "./poses";

const CIRCLE = Math.PI * 2;
/** How far a foot reaches in front of and behind the hips, in units of the hero. */
const REACH = 165;
/** Units the body travels while both feet take a step. A foot on the ground stays where it is. */
export const STRIDE = REACH * 4;
/** Height of a step. */
const STEP_HEIGHT = 85;
/** Agile heroes bounce on their feet. Heavier ones only breathe. */
const BOUNCE = { calmTempo: 1.02, perTempo: 130, max: 17 };

/**
 * Finds the pose of a hero who stands and waits: breathing, shifting weight and
 * moving the hands, each at its own speed so it never looks like a loop.
 *
 * @param heroId - The hero.
 * @param clock - Steps since the fight started.
 * @returns The pose for this moment.
 */
export function stand(heroId: HeroId, clock: number): Pose {
  const { glides, stats } = HERO_KITS[heroId];
  // Quick heroes breathe quickly.
  const phase = (clock * 0.074) / stats.tempo ** 3;
  const breath = Math.sin(phase);
  const late = Math.sin(phase - 0.9);
  const later = Math.sin(phase - 1.7);
  const sway = Math.sin(clock * 0.021);
  const bounce = clamp((BOUNCE.calmTempo - stats.tempo) * BOUNCE.perTempo, 0, BOUNCE.max);
  const hop = Math.abs(Math.sin(phase)) * bounce;
  const hover = Math.sin(clock * 0.045) * 14;
  return {
    ...READY,
    hip: {
      x: READY.hip.x + sway * 12,
      y: glides ? hover - 5 : READY.hip.y - breath * 7 - hop,
    },
    planted: glides ? 0 : 1,
    lean: READY.lean + late * 1.6 + sway * 1.5,
    head: READY.head - later * 2 - sway * 2,
    frontArm: { upper: READY.frontArm.upper + late * 4, fore: READY.frontArm.fore + later * 7 },
    backArm: { upper: READY.backArm.upper - late * 4, fore: READY.backArm.fore + later * 7 },
    frontFoot: glides ? { x: -20 + late * 14, lift: 0, pitch: 0 } : READY.frontFoot,
    turn: { chest: late * 0.07 + sway * 0.08, hips: -sway * 0.06 },
    breath,
  };
}

/**
 * Finds where one foot is during a walk. On the ground it moves back exactly as
 * fast as the body moves forwards, then it swings through the air.
 *
 * @param cycle - Share of the stride, from 0 to 1. The heel lands at 0.
 * @returns The foot.
 */
export function stepFoot(cycle: number): Foot {
  if (cycle < 0.5) {
    const heel = 16 * (1 - smoothstep(0, 0.09, cycle));
    const toes = smoothstep(0.36, 0.5, cycle);
    return { x: REACH * (1 - cycle * 4), lift: toes * 34, pitch: heel - toes * 42 };
  }
  const swing = (cycle - 0.5) * 2;
  return {
    x: REACH * (smoothstep(-0.12, 1.05, swing) * 2 - 1),
    lift: 34 * (1 - swing) + Math.sin(swing * Math.PI) * STEP_HEIGHT,
    pitch: -42 + 58 * smoothstep(0.1, 0.9, swing),
  };
}

/**
 * Finds the pose of a moment in the walk.
 *
 * @param stride - Strides made so far, forwards or backwards.
 * @param speed - Positive forwards, negative backwards.
 * @returns The pose for this moment.
 */
export function walk(stride: number, speed: number): Pose {
  const cycle = stride - Math.floor(stride);
  const swing = Math.cos(cycle * CIRCLE);
  const late = Math.cos(cycle * CIRCLE - 0.7);
  const isForwards = speed > 0;
  return {
    ...READY,
    // Lowest when both feet are apart, highest over the standing leg.
    hip: { x: isForwards ? 14 : -14, y: 58 + Math.cos(cycle * CIRCLE * 2) * 20 },
    lean: (isForwards ? 13 : -3) + Math.cos(cycle * CIRCLE * 2 - 0.8) * 2.5,
    head: isForwards ? -9 : 2,
    // Shoulders turn against the hips, and the arms follow a little later.
    turn: { chest: -swing * 0.34, hips: swing * 0.26 },
    frontArm: { upper: 40 - swing * 20, fore: 118 - late * 18 },
    backArm: { upper: -22 + swing * 30, fore: 52 + late * 24 },
    frontFoot: stepFoot(cycle),
    backFoot: stepFoot((cycle + 0.5) % 1),
    gather: 0.7,
  };
}

/**
 * Finds the pose of a hovering hero on the move: tilted into the wind with the
 * gown trailing behind.
 *
 * @param clock - Steps since the fight started.
 * @param speed - Positive forwards, negative backwards.
 * @returns The pose for this moment.
 */
export function glide(clock: number, speed: number): Pose {
  const way = Math.sign(speed);
  const wave = Math.sin(clock * 0.09);
  return {
    ...READY,
    hip: { x: way * 20, y: -12 + wave * 12 },
    planted: 0,
    lean: way > 0 ? 17 : -9,
    head: way > 0 ? -12 : 4,
    turn: { chest: way * 0.15 + wave * 0.08, hips: 0 },
    frontArm: { upper: 34 - way * 14 + wave * 4, fore: 112 - way * 14 },
    backArm: { upper: -30 - way * 22 + wave * 5, fore: 40 - way * 40 },
    frontFoot: { x: -way * 130, lift: 20, pitch: 0 },
    breath: wave * 1.8,
  };
}
