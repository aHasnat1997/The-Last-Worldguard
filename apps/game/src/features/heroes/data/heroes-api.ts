import { HERO_PROFILES } from "@The-Last-Worldguard/characters/lore";

import type { HeroId } from "@/types/hero";

import type { Hero } from "../types";

/**
 * Loads the page about a hero.
 *
 * @param heroId - The hero to read about.
 * @returns The hero.
 */
export function fetchHero(heroId: HeroId): Promise<Hero> {
  return Promise.resolve(HERO_PROFILES[heroId]);
}
