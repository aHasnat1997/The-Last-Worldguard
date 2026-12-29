import type { HeroId } from "@/types/hero";

/** What the interface needs to name a hero. */
export interface HeroSummary {
  /** Identifies the hero. */
  id: HeroId;
  /** The hero's display name. */
  name: string;
  /** The planet the hero protects. */
  planet: string;
}

/** Names never change during a session, so they are available without loading. */
export const HERO_SUMMARIES: Readonly<Record<HeroId, HeroSummary>> = {
  rudro: { id: "rudro", name: "Rudro", planet: "Zarok" },
  tushar: { id: "tushar", name: "Tushar", planet: "Nivara" },
  bijli: { id: "bijli", name: "Bijli", planet: "Tarshan" },
};

/** Every hero, in the order the interface shows them. */
export const HERO_IDS: readonly HeroId[] = ["rudro", "tushar", "bijli"];

/**
 * Checks whether text from outside the app, such as an address, names a hero.
 *
 * @param value - The text to check.
 * @returns True when it is a hero's id.
 */
export function isHeroId(value: string): value is HeroId {
  return HERO_IDS.some((id) => id === value);
}

/**
 * Finds the page about a hero.
 *
 * @param heroId - The hero.
 * @returns The page's route.
 */
export function getHeroPath(heroId: HeroId): string {
  return `/heroes/${heroId}`;
}
