import type { Pose } from "@The-Last-Worldguard/characters";

/** One number of a pose. */
export type Channel =
  | "hipX"
  | "hipY"
  | "lean"
  | "head"
  | "spin"
  | "planted"
  | "frontUpper"
  | "frontFore"
  | "backUpper"
  | "backFore"
  | "frontX"
  | "frontLift"
  | "frontPitch"
  | "backX"
  | "backLift"
  | "backPitch"
  | "chest"
  | "hips"
  | "frontStretch"
  | "backStretch"
  | "bodyStretch"
  | "breath"
  | "grip"
  | "gather";

/** A number for every channel. */
export type Channels = Record<Channel, number>;

/** How a body moves towards a pose. */
export interface Feel {
  /** How fast it gets there. A pose is nearly reached after `2 / speed` steps. */
  speed: number;
  /** How soon it settles: 1 without swinging past, 0.4 loosely. */
  firmness: number;
}

/** How a channel differs from the others. */
interface Nature {
  /** Multiplies the speed. Movement starts in the hips and runs out to the hands. */
  speed: number;
  /** Never settles more loosely than this. */
  firmness: number;
}

const LIMB: Nature = { speed: 1, firmness: 0.4 };
const FOOT: Nature = { speed: 1.3, firmness: 0.75 };
const SWITCH: Nature = { speed: 1.4, firmness: 1 };

const NATURES: Readonly<Record<Channel, Nature>> = {
  hipX: { speed: 1.25, firmness: 0.6 },
  hipY: { speed: 1.25, firmness: 0.55 },
  lean: { speed: 1.1, firmness: 0.55 },
  head: { speed: 0.8, firmness: 0.45 },
  spin: { speed: 1, firmness: 1 },
  planted: SWITCH,
  frontUpper: LIMB,
  frontFore: { speed: 0.9, firmness: 0.4 },
  backUpper: LIMB,
  backFore: { speed: 0.85, firmness: 0.4 },
  frontX: FOOT,
  frontLift: FOOT,
  frontPitch: FOOT,
  backX: FOOT,
  backLift: FOOT,
  backPitch: FOOT,
  chest: { speed: 1.15, firmness: 0.55 },
  hips: { speed: 1.35, firmness: 0.6 },
  frontStretch: { speed: 1.2, firmness: 0.8 },
  backStretch: { speed: 1.2, firmness: 0.8 },
  bodyStretch: { speed: 1, firmness: 0.7 },
  breath: { speed: 0.8, firmness: 0.7 },
  grip: { speed: 0.9, firmness: 0.35 },
  gather: SWITCH,
};
/** Every channel. */
export const CHANNELS = Object.keys(NATURES) as Channel[];
/** Long steps are cut into parts of this size, so quick springs stay stable. */
const PART = 0.25;

/**
 * Lists the numbers of a pose.
 *
 * @param pose - The pose.
 * @returns Its numbers.
 */
export function toChannels(pose: Pose): Channels {
  const { hip, frontArm, backArm, frontFoot, backFoot, turn, stretch } = pose;
  return {
    hipX: hip.x,
    hipY: hip.y,
    lean: pose.lean,
    head: pose.head,
    spin: pose.spin,
    planted: pose.planted,
    frontUpper: frontArm.upper,
    frontFore: frontArm.fore,
    backUpper: backArm.upper,
    backFore: backArm.fore,
    frontX: frontFoot.x,
    frontLift: frontFoot.lift,
    frontPitch: frontFoot.pitch,
    backX: backFoot.x,
    backLift: backFoot.lift,
    backPitch: backFoot.pitch,
    chest: turn.chest,
    hips: turn.hips,
    frontStretch: stretch.frontArm,
    backStretch: stretch.backArm,
    bodyStretch: stretch.body,
    breath: pose.breath,
    grip: pose.grip,
    gather: pose.gather,
  };
}

/**
 * Builds a pose from its numbers.
 *
 * @param values - The numbers.
 * @returns The pose.
 */
export function toPose(values: Channels): Pose {
  return {
    hip: { x: values.hipX, y: values.hipY },
    lean: values.lean,
    head: values.head,
    spin: values.spin,
    planted: values.planted,
    frontArm: { upper: values.frontUpper, fore: values.frontFore },
    backArm: { upper: values.backUpper, fore: values.backFore },
    frontFoot: { x: values.frontX, lift: values.frontLift, pitch: values.frontPitch },
    backFoot: { x: values.backX, lift: values.backLift, pitch: values.backPitch },
    turn: { chest: values.chest, hips: values.hips },
    stretch: {
      frontArm: values.frontStretch,
      backArm: values.backStretch,
      body: values.bodyStretch,
    },
    breath: values.breath,
    grip: values.grip,
    gather: values.gather,
  };
}

/** A body that moves with weight instead of sliding from pose to pose. */
export interface Springs {
  /** Where every part is. */
  readonly values: Channels;
  /** How fast every part moves, in each step. */
  readonly speeds: Channels;
  /**
   * Moves it on.
   *
   * @param target - Where it wants to be.
   * @param feel - How it gets there.
   * @param steps - Steps since the last picture. May be a fraction.
   */
  update: (target: Channels, feel: Feel, steps: number) => void;
  /** Adds speed to some parts, as a blow or a landing does. */
  push: (speeds: Partial<Channels>) => void;
}

/**
 * Creates a body whose every part is a spring with its own weight. Parts start
 * quickly, swing a little past the pose and settle, one after the other.
 *
 * @param pose - Where it starts.
 * @returns The body.
 */
export function createSprings(pose: Pose): Springs {
  const values = toChannels(pose);
  const speeds = { ...values };
  for (const name of CHANNELS) speeds[name] = 0;
  return {
    values,
    speeds,
    update: (target, feel, steps) => {
      const parts = Math.ceil(steps / PART);
      const time = steps / parts;
      for (const name of CHANNELS) {
        const nature = NATURES[name];
        const pull = feel.speed * nature.speed;
        const firmness = Math.max(feel.firmness, nature.firmness);
        for (let part = 0; part < parts; part += 1) {
          const gap = target[name] - values[name];
          speeds[name] += (pull * pull * gap - 2 * firmness * pull * speeds[name]) * time;
          values[name] += speeds[name] * time;
        }
      }
    },
    push: (extra) => {
      for (const name of CHANNELS) speeds[name] += extra[name] ?? 0;
    },
  };
}
