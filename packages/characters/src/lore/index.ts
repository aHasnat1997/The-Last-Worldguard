/**
 * The words about the heroes and their planets. It has no pictures, so a page
 * that only needs the story does not load any.
 *
 * @module lore
 */
export { HERO_HISTORIES } from "./histories";
export { PLANET_STORIES } from "./planets";
export { HERO_PROFILES } from "./profiles";
export { HERO_IDS, HERO_SUMMARIES, isHeroId } from "./summaries";
export type {
  HeroDetail,
  HeroId,
  HeroProfile,
  HeroSummary,
  HeroTrait,
  HistoryChapter,
  PlanetName,
  PowerId,
} from "./types";
