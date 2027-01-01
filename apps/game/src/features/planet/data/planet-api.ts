import { hasServer } from "@/lib/api/client";
import { overlay, type ServerPlayer } from "@/lib/api/player";
import { changeServerPlayer, fetchServerPlayer } from "@/stores/server-player";
import type { HeroId } from "@/types/hero";

import type { Need, Planet, Upgrade } from "../types";

/** How much one delivery improves a need. */
const NEED_GAIN = 20;
const FULL = 100;
/** How much more each level costs than the one before. */
const PRICE_GROWTH = 1.5;

/** The planet of the demo. With a server, the server's numbers replace these. */
let planet: Planet = {
  name: "Verdara",
  heroId: "orun",
  level: 12,
  needs: [
    { id: "food", name: "Food", value: 18, actionLabel: "Send food", cost: { food: 50 } },
    { id: "health", name: "Health", value: 72, actionLabel: "Heal", cost: { medicine: 15 } },
    { id: "city", name: "City", value: 45, level: 4, actionLabel: "Build", cost: { money: 500 } },
  ],
  upgrades: [
    { id: "battleground", name: "Battleground", level: 3, cost: { money: 800 } },
    { id: "farm", name: "Farm", level: 2, cost: { money: 350 } },
    { id: "hospital", name: "Hospital", level: 2, cost: { money: 400 } },
  ],
};

/**
 * Applies one delivery to a need. A need with a level starts again at the next
 * level when it is full.
 *
 * @param need - The need before the delivery.
 * @returns The need after it.
 */
function meetNeed(need: Need): Need {
  const value = need.value + NEED_GAIN;
  if (need.level !== undefined && value >= FULL) {
    return { ...need, value: value - FULL, level: need.level + 1 };
  }
  return { ...need, value: Math.min(value, FULL) };
}

/**
 * Raises a building by one level and sets the next price.
 *
 * @param upgrade - The building before the upgrade.
 * @returns The building after it.
 */
function raiseLevel(upgrade: Upgrade): Upgrade {
  const money = Math.round((upgrade.cost.money ?? 0) * PRICE_GROWTH);
  return { ...upgrade, level: upgrade.level + 1, cost: { money } };
}

/**
 * Loads the player's planet. What was built moves along when the player
 * chooses another hero.
 *
 * @param heroId - The hero who protects it.
 * @param name - What the player calls it.
 * @returns The planet.
 */
export async function fetchPlanet(heroId: HeroId, name: string): Promise<Planet> {
  planet = { ...planet, heroId, name };
  return hasServer ? update(await fetchServerPlayer()) : planet;
}

/**
 * Takes over the numbers of the server.
 *
 * @param player - The player as the server knows them.
 * @returns The planet with these numbers.
 */
function update({ progress, planet: { needs, buildings } }: ServerPlayer): Planet {
  planet = {
    ...planet,
    level: progress.level,
    needs: overlay(planet.needs, needs),
    upgrades: overlay(planet.upgrades, buildings),
  };
  return planet;
}

/**
 * Improves one need or building. In the demo, paying for it is up to the caller.
 *
 * @param id - The need or building.
 * @returns The planet after the change.
 */
export async function improvePlanet(id: Need["id"] | Upgrade["id"]): Promise<Planet> {
  if (hasServer) return update(await changeServerPlayer(`planet/${id}/improve`));
  planet = {
    ...planet,
    needs: planet.needs.map((need) => (need.id === id ? meetNeed(need) : need)),
    upgrades: planet.upgrades.map((upgrade) => (upgrade.id === id ? raiseLevel(upgrade) : upgrade)),
  };
  return planet;
}
