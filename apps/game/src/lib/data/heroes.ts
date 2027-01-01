import type { PlanetLookId } from "@/lib/data/planet-looks";
import type { HeroId, PowerId } from "@/types/hero";

/** What the interface needs to name a hero. */
export interface HeroSummary {
  /** Identifies the hero. */
  id: HeroId;
  /** The hero's display name. */
  name: string;
  /** What the galaxy calls them, such as "Queen of the Unlit". */
  title: string;
  /** What is said when they win. */
  quote: string;
  /** The planet the hero protects. */
  planet: PlanetLookId;
  /** What the hero fights with, such as "Fire". */
  element: string;
  /** The names of the hero's powers. */
  powers: Readonly<Record<PowerId, string>>;
}

/** Names never change during a session, so they are available without loading. */
export const HERO_SUMMARIES: Readonly<Record<HeroId, HeroSummary>> = {
  orun: {
    id: "orun",
    name: "Orun",
    title: "The First Shaman",
    quote: "The forest remembers every debt.",
    planet: "Verdara",
    element: "Spirit",
    powers: { shot: "Sunseed", rush: "Feather step", rising: "Waking roots", super: "Breath of Verdara" },
  },
  gorath: {
    id: "gorath",
    name: "Gorath",
    title: "The Magma Executioner",
    quote: "The mountain sends its executioner.",
    planet: "Agnis",
    element: "Magma",
    powers: { shot: "Falling cinder", rush: "Furnace boar", rising: "Vein of Agnis", super: "The last sentence" },
  },
  chhaya: {
    id: "chhaya",
    name: "Chhaya",
    title: "Queen of the Unlit",
    quote: "Bow to the dark that feeds you.",
    planet: "Noctis",
    element: "Shadow",
    powers: { shot: "Falling moon", rush: "Raven veil", rising: "Night garden", super: "Total eclipse" },
  },
  kankal: {
    id: "kankal",
    name: "Kankal",
    title: "King of the Buried Sun",
    quote: "Kings do not die. They wait.",
    planet: "Kharun",
    element: "Bone",
    powers: { shot: "Sun disc", rush: "Pyre charge", rising: "Grave teeth", super: "The last sunrise" },
  },
  raktima: {
    id: "raktima",
    name: "Raktima",
    title: "Crimson Saint of War",
    quote: "Pray quickly. Bleed beautifully.",
    planet: "Raktis",
    element: "Blood",
    powers: { shot: "Blood lance", rush: "Scarlet serpent", rising: "Thorn garden", super: "Crown of thorns" },
  },
  himani: {
    id: "himani",
    name: "Himani",
    title: "Empress of the Frozen Dawn",
    quote: "Winter is not cruel. It is honest.",
    planet: "Himara",
    element: "Ice",
    powers: { shot: "Frost arrow", rush: "White wolf", rising: "Glacier fangs", super: "Endless winter" },
  },
  timir: {
    id: "timir",
    name: "Timir",
    title: "The Eclipse Warden",
    quote: "He guards the door nothing returns from.",
    planet: "Umbra",
    element: "Void",
    powers: { shot: "Void comet", rush: "Panther rush", rising: "Black shards", super: "The open void" },
  },
  aurelia: {
    id: "aurelia",
    name: "Aurelia",
    title: "The Fallen Dawn",
    quote: "She fell so the sky could rise.",
    planet: "Celestia",
    element: "Light",
    powers: { shot: "Dawn arrow", rush: "Eagle of light", rising: "Pillar of mercy", super: "Gates of Celestia" },
  },
  kallista: {
    id: "kallista",
    name: "Kallista",
    title: "The Storm Spear",
    quote: "Thunder answers when she calls.",
    planet: "Vajra",
    element: "Storm",
    powers: { shot: "Thunder spear", rush: "Storm hawk", rising: "Lightning root", super: "Wrath of Vajra" },
  },
  vesper: {
    id: "vesper",
    name: "Sister Vesper",
    title: "Saint of the Last Bell",
    quote: "When the bell tolls, kneel or run.",
    planet: "Sanctum",
    element: "Faith",
    powers: { shot: "Bell toll", rush: "White dove", rising: "Bell tower", super: "The last vespers" },
  },
};

/** Every hero, in the order the interface shows them. */
export const HERO_IDS: readonly HeroId[] = [
  "orun",
  "gorath",
  "chhaya",
  "kankal",
  "raktima",
  "himani",
  "timir",
  "aurelia",
  "kallista",
  "vesper",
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
