import { MOTION } from "../engine/constants";
import { getMove } from "../engine/moves";
import type { Fighter } from "../engine/types";

import { getAttackPoses } from "./attack-poses";
import { blend, POSES, READY, type Pose } from "./poses";

const FULL_TURN = 360;
/** Share of the startup spent drawing back. The rest is the snap forwards. */
const WINDUP_SHARE = 0.55;
/** The strike is held a little longer than it hits, so the eye can catch it. */
const HOLD_STEPS = 5;
/** Length of a jump in steps, for the somersault. */
const FLIP_STEPS = 34;

/** Where a fighter's pose is heading. */
interface Target {
  /** The pose. */
  pose: Pose;
  /** Share of the remaining way covered in each step. Higher is snappier. */
  pace: number;
}

/**
 * Adds breathing to the ready pose.
 *
 * @param clock - Steps since the fight started.
 * @returns The pose for this moment.
 */
function breathe(clock: number): Pose {
  const wave = Math.sin(clock * 0.09);
  return {
    ...READY,
    hip: { x: READY.hip.x, y: READY.hip.y + wave * 9 },
    lean: READY.lean + wave * 1.2,
    frontArm: { upper: READY.frontArm.upper + wave * 3, fore: READY.frontArm.fore + wave * 5 },
    backArm: { upper: READY.backArm.upper - wave * 3, fore: READY.backArm.fore + wave * 4 },
  };
}

/**
 * Finds the pose of a moment in the walk.
 *
 * @param age - Steps spent walking.
 * @param speed - Positive forwards, negative backwards.
 * @returns The pose for this moment.
 */
function walk(age: number, speed: number): Pose {
  const phase = age * 0.052 * speed;
  const swing = Math.sin(phase);
  const lift = Math.cos(phase);
  return {
    ...READY,
    hip: { x: READY.hip.x, y: 62 + Math.abs(swing) * 22 },
    lean: speed > 0 ? 12 : 0,
    frontArm: { upper: 38 - swing * 14, fore: 125 - swing * 10 },
    backArm: { upper: -28 + swing * 18, fore: 62 + swing * 14 },
    frontFoot: { x: swing * 105, lift: Math.max(0, lift) * 70, pitch: lift * 14 },
    backFoot: { x: -swing * 105, lift: Math.max(0, -lift) * 70, pitch: -lift * 14 },
  };
}

/**
 * Finds where an attacker's pose is heading: draw back, strike, recover.
 *
 * @param fighter - The attacker.
 * @returns The target.
 */
function attack(fighter: Fighter): Target {
  const { heroId, moveId, age, y, isLow } = fighter;
  if (!moveId) return { pose: READY, pace: 0.2 };
  const { startup, active, weight } = getMove(heroId, moveId);
  const { windup, strike } = getAttackPoses(heroId, moveId);
  const isQuick = weight === "light";
  if (age < startup * WINDUP_SHARE) return { pose: windup, pace: isQuick ? 0.65 : 0.45 };
  if (age < startup + active + HOLD_STEPS) return { pose: strike, pace: isQuick ? 0.8 : 0.74 };
  if (y > 0) return { pose: POSES.fall, pace: 0.16 };
  return { pose: isLow ? POSES.crouch : READY, pace: 0.2 };
}

/**
 * Finds where a fighter's pose is heading.
 *
 * @param fighter - The fighter.
 * @param clock - Steps since the fight started.
 * @returns The target.
 */
function getTarget(fighter: Fighter, clock: number): Target {
  const { mode, age, vx, vy, facing, isLow, heroId } = fighter;
  switch (mode) {
    case "stand":
      return { pose: breathe(clock), pace: 0.22 };
    case "walk":
    case "retreat":
      return { pose: walk(age, vx * facing), pace: 0.45 };
    case "crouch":
      return { pose: POSES.crouch, pace: 0.38 };
    case "dash":
      return { pose: POSES.dash, pace: 0.45 };
    case "backdash":
      return { pose: POSES.backdash, pace: 0.4 };
    case "jump": {
      const pose = vy > 2 ? POSES.leap : POSES.fall;
      // Only the lightest hero turns over in the air.
      const flips = heroId === "bijoya" && vx * facing > 0;
      const spin = flips ? Math.min(1, age / FLIP_STEPS) * FULL_TURN : 0;
      return { pose: { ...pose, spin }, pace: 0.34 };
    }
    case "attack":
      return attack(fighter);
    case "guard":
      return { pose: isLow ? POSES.lowGuard : POSES.guard, pace: 0.6 };
    case "hurt":
      return { pose: isLow ? POSES.lowHurt : POSES.hurt, pace: 0.55 };
    case "launched": {
      // Slammed down, the body falls head first.
      const spin = POSES.launched.spin - Math.max(0, -vy) * 2.4;
      return { pose: { ...POSES.launched, spin }, pace: 0.3 };
    }
    case "down":
      return { pose: POSES.down, pace: 0.45 };
    case "rise":
      return { pose: age < MOTION.landingSteps * 3 ? POSES.rise : POSES.crouch, pace: 0.26 };
    case "victory":
      return { pose: POSES.victory, pace: 0.14 };
  }
}

/** Keeps a fighter's pose moving smoothly. */
export interface Animator {
  /**
   * Moves the pose on.
   *
   * @param fighter - The fighter.
   * @param clock - Steps since the fight started.
   * @param steps - Steps since the last picture. May be a fraction.
   * @returns The new pose.
   */
  update: (fighter: Fighter, clock: number, steps: number) => Pose;
}

/**
 * Creates the animation of one fighter. Poses are never switched, only
 * approached, so every change of plan stays smooth.
 *
 * @returns The animator.
 */
export function createAnimator(): Animator {
  let current = READY;
  return {
    update: (fighter, clock, steps) => {
      const { pose, pace } = getTarget(fighter, clock);
      // After a somersault the body is where it started, so forget full turns.
      if (current.spin - pose.spin > FULL_TURN / 2) {
        current = { ...current, spin: current.spin - FULL_TURN };
      }
      current = blend(current, pose, 1 - (1 - pace) ** steps);
      return current;
    },
  };
}
