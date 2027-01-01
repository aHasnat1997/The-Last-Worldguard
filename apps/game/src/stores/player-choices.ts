import { GROUND_NAMES } from "@/lib/data/grounds";
import { isHeroId } from "@/lib/data/heroes";
import { isPlanetLookId, type PlanetLookId } from "@/lib/data/planet-looks";
import { cleanPlanetName } from "@/lib/planet-name";
import type { HeroId } from "@/types/hero";

/** What the player picked for themselves on the settings screen. */
export interface PlayerChoices {
  /** The hero the player fights with. */
  heroId: HeroId;
  /** The player's own name for their planet. Null keeps the name of the hero's planet. */
  planetName: string | null;
  /** The planet whose scenery their battleground has. Null keeps the hero's own. */
  ground: string | null;
  /** What the planet looks like from space. Null keeps the look of the hero's own. */
  planetLook: PlanetLookId | null;
}

/** The choices of a new player. */
export const DEFAULT_CHOICES: PlayerChoices = {
  heroId: "orun",
  planetName: null,
  ground: null,
  planetLook: null,
};

/**
 * Takes the choices out of a larger state.
 *
 * @param state - Anything that has the choices.
 * @returns Only the choices.
 */
export function pickChoices({ heroId, planetName, ground, planetLook }: PlayerChoices): PlayerChoices {
  return { heroId, planetName, ground, planetLook };
}

/** Heroes of earlier versions and who took their place, with the same way of fighting. */
const HEIRS: ReadonlyMap<string, HeroId> = new Map([
  ["surjo", "orun"],
  ["ronjoy", "gorath"],
  ["jyoti", "aurelia"],
  ["bijoya", "kallista"],
  ["dipti", "vesper"],
]);

/**
 * Finds the hero the player saved.
 *
 * @param saved - What was saved.
 * @returns The hero, or the one of a new player when there is no such hero.
 */
function readHero(saved: unknown): HeroId {
  if (typeof saved !== "string") return DEFAULT_CHOICES.heroId;
  return isHeroId(saved) ? saved : (HEIRS.get(saved) ?? DEFAULT_CHOICES.heroId);
}

/** Planets of earlier versions: some have a new name, some belonged to a hero who is gone. */
const NEW_GROUNDS: ReadonlyMap<string, string> = new Map([
  ["Nox", "Noctis"],
  ["Ossar", "Kharun"],
  ["Karvos", "Raktis"],
  ["Nivara", "Himara"],
  ["Solkai", "Verdara"],
  ["Zarok", "Agnis"],
  ["Elyra", "Celestia"],
  ["Tarshan", "Vajra"],
  ["Aurel", "Sanctum"],
]);

/**
 * Finds the ground the player saved.
 *
 * @param saved - What was saved.
 * @returns The planet's name of today, or null when there is no such ground.
 */
function readGround(saved: unknown): string | null {
  if (typeof saved !== "string") return null;
  const name = NEW_GROUNDS.get(saved) ?? saved;
  return GROUND_NAMES.includes(name) ? name : null;
}

/** Looks of earlier versions and the ones closest to them today. */
const NEW_LOOKS: ReadonlyMap<string, PlanetLookId> = new Map([
  ["frozen", "Himara"],
  ["burning", "Agnis"],
  ["forest", "Verdara"],
  ["storm", "Vajra"],
  ["shattered", "Umbra"],
]);

/**
 * Finds the planet look the player saved.
 *
 * @param saved - What was saved.
 * @returns The look, or null when there is no such look.
 */
function readLook(saved: unknown): PlanetLookId | null {
  if (typeof saved !== "string") return null;
  return isPlanetLookId(saved) ? saved : (NEW_LOOKS.get(saved) ?? null);
}

/**
 * Checks choices that were saved earlier. An old version of the game or the
 * player may have written them, so anything unknown becomes the default.
 *
 * @param saved - What was saved.
 * @returns Choices that are safe to use.
 */
export function readChoices(saved: unknown): PlayerChoices {
  if (typeof saved !== "object" || saved === null) return DEFAULT_CHOICES;
  const { heroId, planetName, ground, planetLook } = saved as Record<string, unknown>;
  return {
    heroId: readHero(heroId),
    planetName: typeof planetName === "string" ? cleanPlanetName(planetName) || null : null,
    ground: readGround(ground),
    planetLook: readLook(planetLook),
  };
}
