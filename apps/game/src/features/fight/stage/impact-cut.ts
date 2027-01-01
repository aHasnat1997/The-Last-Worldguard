import type * as Phaser from "phaser";

import { STAGE_COLORS } from "./themes";

/** Length of the dark and the bright picture, and of the way back, in steps. */
const DARK_UNTIL = 3;
const BRIGHT_UNTIL = 6;
const OVER_AT = 15;
/** Flashing more than three times a second can be dangerous. This stays far below. */
const PAUSE = 50;
const SUPER_SHADE = 0.66;

/** Covers the place behind the fighters for strong moments. */
export interface ImpactCut {
  /** Shows one dark and one bright picture, as in hand-drawn fights. */
  strike: () => void;
  /**
   * Moves it on.
   *
   * @param steps - Steps since the last picture.
   * @param isSuper - Whether a super move is starting, which darkens the place.
   */
  update: (steps: number, isSuper: boolean) => void;
}

/**
 * Creates the cover.
 *
 * @param cover - A rectangle over the place, behind the fighters.
 * @param isCalm - Whether the player asked for less motion. Then nothing flashes.
 * @returns The controls.
 */
export function createImpactCut(cover: Phaser.GameObjects.Rectangle, isCalm: boolean): ImpactCut {
  let age: number = PAUSE;
  let shade = 0;

  return {
    strike: () => {
      if (!isCalm && age >= PAUSE) age = 0;
    },
    update: (steps, isSuper) => {
      shade += ((isSuper ? SUPER_SHADE : 0) - shade) * (1 - 0.75 ** steps);
      if (age < DARK_UNTIL) {
        cover.setFillStyle(STAGE_COLORS.ink).setAlpha(1);
      } else if (age < OVER_AT) {
        const fade = Math.max(0, (age - BRIGHT_UNTIL) / (OVER_AT - BRIGHT_UNTIL));
        cover.setFillStyle(STAGE_COLORS.flash).setAlpha(0.95 * (1 - fade));
      } else {
        cover.setFillStyle(STAGE_COLORS.ink).setAlpha(shade);
      }
      age += steps;
    },
  };
}
