import type * as Phaser from "phaser";

/**
 * A shadow leans to the side and lies flat on the ground. Phaser has no
 * slanting, but turning, flattening and turning again gives the same result.
 * These values are the singular value decomposition of the matrix that keeps
 * `x`, and maps each unit of height to 0.62 sideways and 0.24 up the ground.
 */
const SLANT = 0.62;
const FLATNESS = 0.24;

/** The three steps that slant and flatten. */
interface Flattening {
  /** The turn before. */
  inner: number;
  /** The sizes in between. */
  scale: { x: number; y: number };
  /** The turn after. */
  outer: number;
}

/**
 * Splits a slanted, flat mapping into two turns and a scaling.
 *
 * @returns The three steps.
 */
function flatten(): Flattening {
  // The matrix [[1, c], [0, d]] applied to a point (x, y), with y down.
  const c = -SLANT;
  const d = FLATNESS;
  const sum = Math.atan2(-c, 1 + d);
  const difference = Math.atan2(c, 1 - d);
  const long = Math.hypot(1 + d, c) / 2;
  const short = Math.hypot(1 - d, c) / 2;
  return {
    outer: (difference + sum) / 2,
    scale: { x: long + short, y: long - short },
    inner: (sum - difference) / 2,
  };
}

/** A fighter's shadow on the ground. */
export interface CastShadow {
  /** The outermost part. Move it to the fighter's feet. */
  root: Phaser.GameObjects.Container;
  /** Put the dark copies of the pictures in here, and mirror it like the fighter. */
  body: Phaser.GameObjects.Container;
}

/**
 * Creates an empty shadow.
 *
 * @param scene - The scene.
 * @returns Its two useful parts.
 */
export function createCastShadow(scene: Phaser.Scene): CastShadow {
  const { inner, scale, outer } = flatten();
  const body = scene.add.container();
  const turned = scene.add.container(0, 0, [body]).setRotation(inner);
  const root = scene.add.container(0, 0, [turned]).setRotation(outer).setScale(scale.x, scale.y);
  return { root, body };
}
