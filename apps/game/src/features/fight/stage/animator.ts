import { MOTION } from "../engine/constants";
import { HERO_KITS } from "../engine/hero-kits";
import { getMove } from "../engine/moves";
import type { Fighter, MoveId } from "../engine/types";

import { getAttackPoses } from "./attack-poses";
import { glide, stand, STRIDE, walk } from "./gaits";
import { clamp, mix } from "./numbers";
import { POSES, READY, type Pose } from "./poses";
import { createSprings, toChannels, toPose, type Channels, type Feel } from "./springs";

const FULL_TURN = 360;
/** Share of the startup spent drawing back. The rest is the snap forwards. */
const WINDUP_SHARE = 0.55;
/** The strike is held a little longer than it hits, so the eye can catch it. */
const HOLD_STEPS = 4;
/** Then the arm swings on before the hero gathers. */
const FOLLOW_STEPS = 7;
/** How much of the way back to the ready pose is made while swinging on. */
const FOLLOW_SHARE = 0.4;
/** Length of a jump in steps, for the somersault. */
const FLIP_STEPS = 34;
/** Slower than this, a jump is near its highest point. */
const APEX_SPEED = 7;
/** Each pixel per step of extra speed swings the body this far, in degrees per step. */
const INERTIA = 0.32;
/** A foot that has to move over the ground is lifted instead of dragged. */
const STEP_LIFT = { perSpeed: 3.2, max: 62 };
const KICKS: ReadonlySet<MoveId> = new Set(["lightKick", "heavyKick", "lowKick", "sweep", "airKick"]);

/** Where a fighter's pose is heading. */
interface Target {
  /** The pose. */
  pose: Pose;
  /** How the body gets there. */
  feel: Feel;
}

/** A blow to a fighter. */
export interface Blow {
  /** 1 is a light hit. */
  force: number;
  /** Where it lands, as a share of the body: 0 at the feet, 1 at the top. */
  height: number;
}

/** Hits above this share of the body throw the head back. Lower ones fold the body. */
const FACE = 0.6;

/**
 * Adds the turn of the body to an attack. Fists come from the hips and the
 * shoulder behind them, kicks from the hips.
 *
 * @param pose - The pose.
 * @param moveId - The attack.
 * @param isStrike - Whether it is the strike, and not drawing back.
 * @returns The pose with the turn.
 */
function twist(pose: Pose, moveId: MoveId, isStrike: boolean): Pose {
  if (KICKS.has(moveId)) {
    return { ...pose, turn: isStrike ? { chest: -0.45, hips: 0.6 } : { chest: 0.25, hips: -0.35 } };
  }
  return { ...pose, turn: isStrike ? { chest: 0.7, hips: 0.45 } : { chest: -0.6, hips: -0.3 } };
}

/**
 * Finds the pose between two others.
 *
 * @param from - The pose at share 0.
 * @param to - The pose at share 1.
 * @param share - How far along.
 * @returns The pose in between.
 */
function between(from: Pose, to: Pose, share: number): Pose {
  const values = toChannels(from);
  const goal = toChannels(to);
  for (const name of Object.keys(values) as (keyof Channels)[]) {
    values[name] = mix(values[name], goal[name], share);
  }
  return toPose(values);
}

/**
 * Finds where an attacker's pose is heading: draw back, strike, swing on, gather.
 *
 * @param fighter - The attacker.
 * @returns The target.
 */
function attack(fighter: Fighter): Target {
  const { heroId, moveId, age, y, isLow } = fighter;
  if (!moveId) return { pose: READY, feel: { speed: 0.35, firmness: 0.7 } };
  const { startup, active, weight } = getMove(heroId, moveId);
  const poses = getAttackPoses(heroId, moveId);
  const isQuick = weight === "light";
  if (age < startup * WINDUP_SHARE) {
    const feel = { speed: isQuick ? 0.95 : 0.55, firmness: 0.8 };
    return { pose: twist(poses.windup, moveId, false), feel };
  }
  const strike = twist(poses.strike, moveId, true);
  const end = startup + active + HOLD_STEPS;
  if (age < end) return { pose: strike, feel: { speed: isQuick ? 1.2 : 1.05, firmness: 0.62 } };
  if (y > 0) return { pose: POSES.fall, feel: { speed: 0.28, firmness: 0.7 } };
  const rest = isLow ? POSES.crouch : READY;
  if (age < end + FOLLOW_STEPS) {
    return { pose: between(strike, rest, FOLLOW_SHARE), feel: { speed: 0.3, firmness: 0.6 } };
  }
  return { pose: rest, feel: { speed: 0.33, firmness: 0.62 } };
}

/**
 * Finds the pose of a moment in the air.
 *
 * @param fighter - The fighter.
 * @returns The target.
 */
function jump({ vx, vy, facing, heroId, age }: Fighter): Target {
  // Only the lightest hero turns over in the air.
  const flips = heroId === "bijoya" && vx * facing > 0;
  if (flips) {
    const spin = Math.min(1, age / FLIP_STEPS) * FULL_TURN;
    const pose = vy > -APEX_SPEED ? POSES.tuck : POSES.fall;
    return { pose: { ...pose, spin }, feel: { speed: 0.6, firmness: 0.8 } };
  }
  const feel = { speed: 0.34, firmness: 0.6 };
  if (vy > APEX_SPEED) return { pose: POSES.leap, feel: { ...feel, speed: 0.5 } };
  return { pose: vy > -APEX_SPEED ? POSES.tuck : POSES.fall, feel };
}

/** What the animation remembers between pictures. */
interface Memory {
  /** Strides made so far. */
  stride: number;
  /** Whether the last blow went to the head. */
  isFaceHit: boolean;
}

/**
 * Finds where a fighter's pose is heading.
 *
 * @param fighter - The fighter.
 * @param clock - Steps since the fight started.
 * @param memory - What happened before.
 * @returns The target.
 */
function getTarget(fighter: Fighter, clock: number, memory: Memory): Target {
  const { mode, age, vx, vy, facing, isLow, heroId } = fighter;
  switch (mode) {
    case "stand":
      return { pose: stand(heroId, clock), feel: { speed: 0.34, firmness: 0.55 } };
    case "walk":
    case "retreat": {
      const speed = vx * facing;
      if (HERO_KITS[heroId].glides) {
        return { pose: glide(clock, speed), feel: { speed: 0.26, firmness: 0.6 } };
      }
      // Slower at first, so the first step grows out of the stance.
      return { pose: walk(memory.stride, speed), feel: { speed: age < 6 ? 0.5 : 0.95, firmness: 0.8 } };
    }
    case "crouch":
      return { pose: POSES.crouch, feel: { speed: 0.5, firmness: 0.6 } };
    case "dash":
      return { pose: POSES.dash, feel: { speed: 0.55, firmness: 0.7 } };
    case "backdash":
      return { pose: POSES.backdash, feel: { speed: 0.5, firmness: 0.7 } };
    case "jump":
      return jump(fighter);
    case "attack":
      return attack(fighter);
    case "guard":
      return { pose: isLow ? POSES.lowGuard : POSES.guard, feel: { speed: 0.75, firmness: 0.6 } };
    case "hurt": {
      const high = isLow ? POSES.lowHurt : POSES.hurt;
      return {
        pose: memory.isFaceHit ? high : POSES.winded,
        feel: { speed: 0.42, firmness: 0.45 },
      };
    }
    case "launched": {
      // Slammed down, the body falls head first. The limbs trail behind it.
      const spin = POSES.launched.spin - Math.max(0, -vy) * 2.4;
      const trail = clamp(vy * 4, -70, 70);
      const { frontArm, backArm } = POSES.launched;
      return {
        pose: {
          ...POSES.launched,
          spin,
          frontArm: { upper: frontArm.upper - trail, fore: frontArm.fore - trail * 1.4 },
          backArm: { upper: backArm.upper - trail, fore: backArm.fore - trail * 1.4 },
        },
        feel: { speed: 0.3, firmness: 0.4 },
      };
    }
    case "down":
      return { pose: POSES.down, feel: { speed: 0.42, firmness: 0.5 } };
    case "rise": {
      const pose = age < MOTION.landingSteps * 2 ? POSES.push : POSES.rise;
      return { pose, feel: { speed: 0.36, firmness: 0.7 } };
    }
    case "victory":
      return { pose: { ...POSES.victory, breath: Math.sin(clock * 0.09) }, feel: { speed: 0.2, firmness: 0.55 } };
  }
}

/** Keeps a fighter's body moving with weight. */
export interface Animator {
  /**
   * Moves the pose on.
   *
   * @param fighter - The fighter.
   * @param clock - Steps since the fight started.
   * @param steps - Steps since the last picture. May be a fraction.
   * @param distance - Units of the hero traveled forwards since the last picture.
   * @returns The new pose.
   */
  update: (fighter: Fighter, clock: number, steps: number, distance: number) => Pose;
  /** Reacts to a blow. */
  hit: (blow: Blow) => void;
  /** Gives in at the knees, as when landing. 1 is a normal jump. */
  land: (force: number) => void;
}

/**
 * Creates the animation of one fighter. Poses are only goals: the body moves
 * towards them like a real one, with weight, swing and settling.
 *
 * @returns The animator.
 */
export function createAnimator(): Animator {
  const body = createSprings(READY);
  const { values, speeds } = body;
  const memory: Memory = { stride: 0, isFaceHit: true };
  let lastSpeed = 0;

  return {
    hit: ({ force, height }) => {
      memory.isFaceHit = height > FACE;
      const kick = memory.isFaceHit
        ? { head: -9, lean: -4.5, chest: -0.13, hipX: -5 }
        : { head: 5, lean: 5, chest: -0.06, hipX: -16, hipY: 6 };
      for (const name of Object.keys(kick) as (keyof typeof kick)[]) kick[name] *= force;
      body.push({ ...kick, frontUpper: 8 * force, backUpper: -10 * force });
    },
    land: (force) => {
      body.push({ hipY: 34 * force, lean: 2.5 * force, frontUpper: -7 * force, backUpper: 6 * force });
    },
    update: (fighter, clock, steps, distance) => {
      const { mode, vx, facing } = fighter;
      const isWalking = mode === "walk" || mode === "retreat";
      memory.stride = isWalking ? memory.stride + distance / STRIDE : 0;
      const { pose, feel } = getTarget(fighter, clock, memory);
      // After a somersault the body is where it started, so forget full turns.
      if (values.spin - pose.spin > FULL_TURN / 2) values.spin -= FULL_TURN;
      if (steps > 0) {
        const speed = vx * facing;
        body.push({ lean: clamp((lastSpeed - speed) * INERTIA, -4, 4) });
        lastSpeed = speed;
        const target = toChannels(pose);
        // Whatever hangs at the end of a limb arrives late.
        target.grip = clamp(-speeds.frontFore * 1.1, -30, 30);
        target.head += clamp(-speeds.lean * 1.6, -14, 14);
        body.update(target, feel, steps);
      }
      const current = toPose(values);
      if (isWalking || current.planted < 0.5) return current;
      const getLift = (footSpeed: number) =>
        Math.min(STEP_LIFT.max, Math.abs(footSpeed) * STEP_LIFT.perSpeed);
      current.frontFoot.lift += getLift(speeds.frontX);
      current.backFoot.lift += getLift(speeds.backX);
      return current;
    },
  };
}
