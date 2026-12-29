import type { HeroId, PowerId } from "@/types/hero";

/** What the interface needs to name a hero. */
export interface HeroSummary {
  /** Identifies the hero. */
  id: HeroId;
  /** The hero's display name. */
  name: string;
  /** The planet the hero protects. */
  planet: string;
  /** What the hero fights with, such as "Fire". */
  element: string;
  /** The names of the hero's powers. */
  powers: Readonly<Record<PowerId, string>>;
}

/** Names never change during a session, so they are available without loading. */
export const HERO_SUMMARIES: Readonly<Record<HeroId, HeroSummary>> = {
  ronjoy: {
    id: "ronjoy",
    name: "Ronjoy",
    planet: "Zarok",
    element: "Fire",
    powers: { shot: "Ember shot", rush: "Comet rush", rising: "Rising flare", super: "Zarok burning" },
  },
  himani: {
    id: "himani",
    name: "Himani",
    planet: "Nivara",
    element: "Ice",
    powers: { shot: "Frost shard", rush: "Avalanche glide", rising: "Glacier fangs", super: "Silence of Nivara" },
  },
  bijoya: {
    id: "bijoya",
    name: "Bijoya",
    planet: "Tarshan",
    element: "Storm",
    powers: { shot: "Spark bolt", rush: "Flash step", rising: "Thunder rise", super: "Storm of Tarshan" },
  },
  kankal: {
    id: "kankal",
    name: "Kankal",
    planet: "Ossar",
    element: "Bone",
    powers: { shot: "Bone shard", rush: "Coffin slide", rising: "Grave teeth", super: "Harvest of Ossar" },
  },
  surjo: {
    id: "surjo",
    name: "Surjo",
    planet: "Solkai",
    element: "Sun",
    powers: { shot: "Sun bolt", rush: "Solar step", rising: "Dawn pillar", super: "Noon of Solkai" },
  },
  dipti: {
    id: "dipti",
    name: "Dipti",
    planet: "Aurel",
    element: "Light",
    powers: { shot: "Oath bolt", rush: "Pilgrim step", rising: "Vow pillar", super: "Judgement of Aurel" },
  },
  raktima: {
    id: "raktima",
    name: "Raktima",
    planet: "Karvos",
    element: "Blood",
    powers: { shot: "Blood flare", rush: "Scarlet rush", rising: "Crimson rise", super: "Karvos unchained" },
  },
  timir: {
    id: "timir",
    name: "Timir",
    planet: "Umbra",
    element: "Hex",
    powers: { shot: "Hex fire", rush: "Cape rush", rising: "Rising hex", super: "Curse of Umbra" },
  },
  chhaya: {
    id: "chhaya",
    name: "Chhaya",
    planet: "Nox",
    element: "Shadow",
    powers: { shot: "Shadow shard", rush: "Gloom glide", rising: "Night fangs", super: "Nox descends" },
  },
  jyoti: {
    id: "jyoti",
    name: "Jyoti",
    planet: "Elyra",
    element: "Halo",
    powers: { shot: "Halo bolt", rush: "Feather step", rising: "Heaven pillar", super: "Wrath of Elyra" },
  },
};

/** Every hero, in the order the interface shows them. */
export const HERO_IDS: readonly HeroId[] = [
  "ronjoy",
  "himani",
  "bijoya",
  "kankal",
  "surjo",
  "dipti",
  "raktima",
  "timir",
  "chhaya",
  "jyoti",
];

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
