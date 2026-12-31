import type { PoseName } from "@The-Last-Worldguard/characters";
import type * as Phaser from "phaser";

import type { Point } from "../stage/point";
import { showFrame, type FrameArt } from "./frame-loader";

const COUNT = 6;
const LIFE = 13;
/** Pixels between two of them. */
const DISTANCE = 62;
const OPACITY = 0.5;
const FILL_TINT = 1;

/** A copy of a drawing that stays behind and fades. */
interface Copy {
  /** The picture. */
  image: Phaser.GameObjects.Image;
  /** Steps until it is gone. */
  left: number;
}

/** What a fast hero leaves behind. */
export interface Afterimages {
  /**
   * Leaves a copy when the hero has moved far enough.
   *
   * @param pose - The drawing.
   * @param point - The point between the hero's feet.
   * @param facing - 1 when facing right, -1 when facing left.
   */
  leave: (pose: PoseName, point: Point, facing: 1 | -1) => void;
  /** Lets them fade for some steps. */
  update: (steps: number) => void;
}

/**
 * Prepares the copies that a hero leaves behind in a dash or a power.
 *
 * @param scene - The scene. Everything added later is in front of them.
 * @param key - The name of the hero's sheet.
 * @param art - The hero.
 * @returns The controls.
 */
export function createAfterimages(scene: Phaser.Scene, key: string, { hero }: FrameArt): Afterimages {
  const layer = scene.add.container();
  const [, main] = hero.colors;
  const copies: Copy[] = Array.from({ length: COUNT }, () => {
    const image = scene.add.image(0, 0, key).setVisible(false).setTint(main);
    image.setTintMode(FILL_TINT);
    layer.add(image);
    return { image, left: 0 };
  });
  let last: Point | null = null;
  let next = 0;

  return {
    leave: (pose, point, facing) => {
      if (last && Math.hypot(point.x - last.x, point.y - last.y) < DISTANCE) return;
      last = point;
      const copy = copies[next];
      next = (next + 1) % COUNT;
      if (!copy) return;
      showFrame(copy.image, key, pose, hero.poses.frames[pose], hero.size);
      copy.image.setPosition(point.x, point.y).setVisible(true);
      copy.image.scaleX *= facing;
      copy.left = LIFE;
    },
    update: (steps) => {
      for (const copy of copies) {
        copy.left = Math.max(0, copy.left - steps);
        copy.image.setAlpha((copy.left / LIFE) * OPACITY).setVisible(copy.left > 0);
      }
    },
  };
}
