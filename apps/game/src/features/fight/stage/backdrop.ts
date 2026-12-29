import type * as Phaser from "phaser";

import type { LayerName } from "@/lib/data/grounds";

import { WORLD } from "./camera";
import type { Ground } from "./grounds";

/**
 * How much of the camera's movement each picture follows. The sky almost keeps
 * up with the camera, so it seems far away. The front stands still, because the
 * fighters walk on it.
 */
const DEPTHS: Readonly<Record<LayerName, number>> = { sky: 0.6, far: 0.36, near: 0.16, front: 0 };

/** The place behind the fighters. */
export interface Backdrop {
  /**
   * Shows a place and moves its pictures with the camera.
   *
   * @param ground - The place of the current round.
   */
  update: (ground: Ground) => void;
}

/**
 * Puts all places of a fight on the stage, behind everything added later.
 *
 * @param scene - The scene they belong to.
 * @param grounds - The places.
 * @param isCalm - Whether the player asked for less motion. The pictures then stand still.
 * @returns The controls.
 */
export function createBackdrop(
  scene: Phaser.Scene,
  grounds: readonly Ground[],
  isCalm: boolean,
): Backdrop {
  const middle = { x: WORLD.width / 2, y: WORLD.height / 2 };
  const pictures = grounds.flatMap((ground, index) =>
    ground.layers.map(({ name, image }) => {
      const key = `ground-${String(index)}-${name}`;
      scene.textures.addImage(key, image);
      const picture = scene.add.image(middle.x, middle.y, key);
      picture.setDisplaySize(WORLD.width, WORLD.height).setVisible(false);
      return { ground, picture, depth: isCalm ? 0 : DEPTHS[name] };
    }),
  );

  return {
    update: (current) => {
      const { width, height, zoom, scrollX, scrollY } = scene.cameras.main;
      const x = scrollX + width / 2 - middle.x;
      // At rest the camera sees the bottom of the world, however close it is.
      const y = Math.min(0, scrollY + height / 2 + height / zoom / 2 - WORLD.height);
      for (const { ground, picture, depth } of pictures) {
        picture.setVisible(ground === current);
        picture.setPosition(middle.x + x * depth, middle.y + y * depth);
      }
    },
  };
}
