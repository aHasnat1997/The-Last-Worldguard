import type * as Phaser from "phaser";

import { ARENA } from "../engine/constants";
import type { Fighter, Weight } from "../engine/types";

/** The size of the pictures behind the fight. */
export const WORLD = { width: ARENA.width, height: 900, ground: 812 } as const;
/** The part of the world the design shows. */
const VIEW = { height: 720, minWidth: 1020 } as const;
const SHAKE: Readonly<Record<Weight, number>> = { light: 2.5, heavy: 8, power: 11, super: 20 };
/** Height of the stage for which the characters' shakes are measured. */
const SHAKE_VIEW = 640;
const CLOSE = 260;
/** Strong hits pull the picture closer for a moment. */
const KICK = 0.09;
/** The picture moves back this much for a fight in the air. */
const AIR_ZOOM = 0.2;
const SUPER_ZOOM = 1.32;

/** Frames the fight. */
export interface FightCamera {
  /** Shakes the picture. */
  shake: (weight: Weight) => void;
  /** Shakes the picture over a whole range of pixels, measured on a low stage. Strong hits also pull it closer. */
  shakeBy: (range: number, isStrong: boolean) => void;
  /**
   * Follows the fighters.
   *
   * @param fighters - Both fighters.
   * @param star - The fighter who starts a super move, or null.
   * @param steps - Steps since the last picture.
   */
  update: (fighters: readonly [Fighter, Fighter], star: Fighter | null, steps: number) => void;
}

/**
 * Keeps a view inside the world, or centers it when the world is too small.
 *
 * @param middle - Where the view wants its middle.
 * @param view - The size of the view.
 * @param world - The size of the world.
 * @returns The allowed middle.
 */
function keepInside(middle: number, view: number, world: number): number {
  if (view >= world) return world / 2;
  return Math.min(world - view / 2, Math.max(view / 2, middle));
}

/**
 * Creates the camera of a fight. It moves closer when the fighters do.
 *
 * @param camera - The scene's camera.
 * @param isCalm - Whether the player asked for less motion.
 * @returns The controls.
 */
export function createFightCamera(
  camera: Phaser.Cameras.Scene2D.Camera,
  isCalm: boolean,
): FightCamera {
  let strength = 0;
  let zoom = 1;
  let kick = 0;
  let x = WORLD.width / 2;
  let y = WORLD.height - VIEW.height / 2;

  return {
    shake: (weight) => {
      if (isCalm) return;
      strength = Math.max(strength, SHAKE[weight]);
      if (weight !== "light") kick = KICK;
    },
    shakeBy: (range, isStrong) => {
      if (isCalm) return;
      if (isStrong) kick = KICK;
      strength = Math.max(strength, ((range / 2) * VIEW.height) / SHAKE_VIEW);
    },
    update: ([left, right], star, steps) => {
      const { width, height } = camera;
      const base = Math.max(
        Math.min(height / VIEW.height, width / VIEW.minWidth),
        width / WORLD.width,
      );
      const distance = Math.abs(left.x - right.x);
      const closeness = Math.max(0, 1 - Math.max(0, distance - CLOSE) / CLOSE);
      const wanted = star && !isCalm ? SUPER_ZOOM : 1 + closeness * 0.1 - Math.min(1, Math.max(left.y, right.y) / 220) * AIR_ZOOM;
      zoom += (wanted - zoom) * (1 - 0.88 ** steps);
      kick *= 0.86 ** steps;
      const scale = base * (zoom + kick);

      const lift = Math.max(left.y, right.y) * 0.4;
      const goalX = star ? star.x + star.facing * 90 : (left.x + right.x) / 2;
      const goalY = star ? WORLD.ground - 200 : WORLD.height - VIEW.height / 2 / zoom - lift;
      const follow = 1 - 0.84 ** steps;
      x += (goalX - x) * follow;
      y += (goalY - y) * follow;

      strength *= 0.86 ** steps;
      const jolt = () => (steps === 0 ? 0 : 1) * (Math.random() * 2 - 1) * strength;
      camera.setZoom(scale);
      camera.centerOn(
        keepInside(x + jolt(), width / scale, WORLD.width),
        keepInside(y + jolt(), height / scale, WORLD.height),
      );
    },
  };
}
