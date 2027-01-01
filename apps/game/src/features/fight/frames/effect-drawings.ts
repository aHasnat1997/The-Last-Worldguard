import {
  DRAWN_HEROES,
  SHARED_EFFECTS,
  type OwnEffectName,
  type SharedEffectName,
} from "@The-Last-Worldguard/characters";

import type { HeroId } from "@/types/hero";

import type { EffectFrame } from "./atlas-effects";

/** Each effect that is drawn in four pictures. */
type Series = "burst" | "heavy" | "guard" | "charge" | "ground";

/**
 * Finds a drawing among a hero's own effects.
 *
 * @param heroId - The hero.
 * @param name - The effect.
 * @returns The drawing.
 */
export function own(heroId: HeroId, name: OwnEffectName): EffectFrame {
  return { key: `own:${heroId}`, name, frame: DRAWN_HEROES[heroId].effects.frames[name] };
}

/**
 * Finds a drawing among the effects that all heroes share.
 *
 * @param heroId - The hero whose colors it has.
 * @param name - The effect.
 * @returns The drawing.
 */
export function shared(heroId: HeroId, name: SharedEffectName): EffectFrame {
  return { key: `shared:${heroId}`, name, frame: SHARED_EFFECTS.frames[name] };
}

/**
 * Finds the four drawings of a series.
 *
 * @param heroId - The hero whose colors they have.
 * @param name - The series.
 * @returns The drawings, in order.
 */
export function series(heroId: HeroId, name: Series): EffectFrame[] {
  return ([0, 1, 2, 3] as const).map((index) => shared(heroId, `${name}_${index}`));
}

/**
 * Finds the height of a standing hero in the arena.
 *
 * @param heroId - The hero.
 * @returns The height.
 */
export function getHeight(heroId: HeroId): number {
  const { height, size } = DRAWN_HEROES[heroId];
  return height * size;
}
