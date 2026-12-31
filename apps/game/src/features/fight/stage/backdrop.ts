import type * as Phaser from "phaser";

import { WORLD } from "./camera";
import type { Ground } from "./grounds";

/** The place behind the fighters. */
export interface Backdrop {
  /**
   * Shows a place and hides the others.
   *
   * @param ground - The place of the current round.
   */
  show: (ground: Ground) => void;
}

/**
 * Puts all places of a fight on the stage, behind everything added later.
 *
 * @param scene - The scene they belong to.
 * @param grounds - The places.
 * @returns The controls.
 */
export function createBackdrop(scene: Phaser.Scene, grounds: readonly Ground[]): Backdrop {
  const pictures = grounds.map((ground, index) => {
    const key = `ground-${String(index)}`;
    scene.textures.addImage(key, ground.image);
    const picture = scene.add.image(WORLD.width / 2, WORLD.height / 2, key);
    picture.setDisplaySize(WORLD.width, WORLD.height).setVisible(false);
    return { ground, picture };
  });

  return {
    show: (current) => {
      for (const { ground, picture } of pictures) picture.setVisible(ground === current);
    },
  };
}
