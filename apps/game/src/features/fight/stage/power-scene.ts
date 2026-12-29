import type * as Phaser from "phaser";

import type { Sprites } from "./sprites";

/** What the effects of a power need to know. */
export interface PowerScene {
  /** For pictures. */
  sprites: Sprites;
  /** For lightning and beams. Cleared before every picture. */
  graphics: Phaser.GameObjects.Graphics;
  /** The height of the ground on the stage. */
  ground: number;
  /** Steps since the last picture. Effects appear in proportion to it. */
  steps: number;
  /** Steps since the fight started. */
  clock: number;
}

/**
 * Decides whether something that happens every few steps happens now.
 *
 * @param scene - The scene.
 * @param every - How many steps lie between two times.
 * @returns True when it is time.
 */
export function isTime({ clock, steps }: PowerScene, every: number): boolean {
  return Math.floor(clock / every) !== Math.floor((clock - steps) / every);
}
