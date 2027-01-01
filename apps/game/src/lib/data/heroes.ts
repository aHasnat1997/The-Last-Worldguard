import type { HeroId } from "@/types/hero";

// The website tells the same story, so the words are in the shared package.
export { HERO_IDS, HERO_SUMMARIES, isHeroId, type HeroSummary } from "@The-Last-Worldguard/characters/lore";

/**
 * Finds the page about a hero.
 *
 * @param heroId - The hero.
 * @returns The page's route.
 */
export function getHeroPath(heroId: HeroId): string {
  return `/heroes/${heroId}`;
}
