import type { Adaptations } from "./retarget";
import { aim, DRAWN_THRUST, OVERHEAD_CUT, UPWARD_SWING } from "./weapon-moves";

/** How a character holds a pole between the attacks, as directions like in `aim`. */
export interface PoleRest {
  /** Standing. */
  standing: number;
  /** Crouching. */
  crouching: number;
}

/**
 * The attacks of characters with a staff or a spear in the leading hand. They
 * thrust and cut with the far end. Everything else depends on the pole.
 *
 * @param rest - How the character holds it.
 * @returns The changes to the shared animations.
 */
export function createPoleMoves({ standing, crouching }: PoleRest): Adaptations {
  return {
    attack_light: aim([standing, -34, -8, -2, -2, -24, -48, standing + 10]),
    attack_combo_02: aim([standing, -128, -172, -84, 6, 14, 14, 2, -34, standing + 18], OVERHEAD_CUT),
    attack_pierce: aim([standing, -40, -12, -2, -2, -2, -20, -46, standing + 24, standing + 10, standing]),
    uppercut: aim(
      [standing, 4, 38, 42, -6, -62, -76, -80, -82, standing + 2, standing + 1, standing, standing],
      UPWARD_SWING,
    ),
    crouch_punch: aim([crouching, -40, -12, -5, -5, -16, -36, crouching]),
    air_slam: aim([-94, -128, -158, -70, 34, 36, 36, -14, -72]),
    special_attack: aim(
      [
        standing, standing + 20, -40, -28, -26, -25, -24, -24, -24,
        -14, -6, -6, -6, -7, -20, -46, standing + 18, standing + 4,
      ],
      DRAWN_THRUST,
    ),
    ultimate_beam: aim([
      standing, standing, standing, standing, -88, -88, -62, -30, -8,
      -1, -1, -1, -1, -1, -1, -1, -14, -34, -54, standing + 14, standing,
    ]),
  };
}
