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
  /** What the planet looks like from space. */
  planetLook: PlanetLookId;
}

/** The choices of a new player. */
export const DEFAULT_CHOICES: PlayerChoices = {
  heroId: "ronjoy",
  planetName: null,
  ground: null,
  planetLook: "city",
};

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
    heroId: typeof heroId === "string" && isHeroId(heroId) ? heroId : DEFAULT_CHOICES.heroId,
    planetName: typeof planetName === "string" ? cleanPlanetName(planetName) || null : null,
    ground: typeof ground === "string" && GROUND_NAMES.includes(ground) ? ground : null,
    planetLook:
      typeof planetLook === "string" && isPlanetLookId(planetLook)
        ? planetLook
        : DEFAULT_CHOICES.planetLook,
  };
}
