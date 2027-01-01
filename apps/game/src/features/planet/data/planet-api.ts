import type { BuildingId, NeedId, ServerPlayer } from "@/lib/api/player";
import { changeServerPlayer, fetchServerPlayer } from "@/stores/server-player";

import type { ImprovementId, Need, Planet } from "../types";

/** The words for what the server only knows by its id. */
const NEEDS: Readonly<Record<NeedId, Pick<Need, "name" | "actionLabel">>> = {
  food: { name: "Food", actionLabel: "Send food" },
  health: { name: "Health", actionLabel: "Heal" },
  city: { name: "City", actionLabel: "Build" },
};
const BUILDINGS: Readonly<Record<BuildingId, string>> = {
  battleground: "Battleground",
  farm: "Farm",
  hospital: "Hospital",
};

/**
 * Describes the planet of a player.
 *
 * @param player - The player as the server knows them.
 * @returns Their planet.
 */
function readPlanet({ progress, planet }: ServerPlayer): Planet {
  return {
    level: progress.level,
    needs: planet.needs.map((need) => ({ ...need, ...NEEDS[need.id] })),
    upgrades: planet.buildings.map((building) => ({ ...building, name: BUILDINGS[building.id] })),
  };
}

/**
 * Loads the player's planet.
 *
 * @returns The planet.
 */
export async function fetchPlanet(): Promise<Planet> {
  return readPlanet(await fetchServerPlayer());
}

/**
 * Improves one need or building. The server takes the price.
 *
 * @param id - The need or building.
 * @returns The planet after the change.
 */
export async function improvePlanet(id: ImprovementId): Promise<Planet> {
  return readPlanet(await changeServerPlayer(`planet/${id}/improve`));
}
