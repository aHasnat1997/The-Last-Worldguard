import { HERO_SUMMARIES } from "@/lib/data/heroes";
import type { HeroId } from "@/types/hero";

import type { Need, Planet, Upgrade } from "../types";

/** How much one delivery improves a need. */
const NEED_GAIN = 20;
const FULL = 100;
/** How much more each level costs than the one before. */
const PRICE_GROWTH = 1.5;

/** Mock data. It lives here so that changes survive a visit to another screen. */
let planet: Planet = {
  name: "Zarok",
  heroId: "ronjoy",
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
 * @returns The planet.
 */
export function fetchPlanet(heroId: HeroId): Promise<Planet> {
  planet = { ...planet, heroId, name: HERO_SUMMARIES[heroId].planet };
  return Promise.resolve(planet);
}

/**
 * Improves one need or building. Paying for it is up to the caller.
 *
 * @param id - The need or building.
 * @returns The planet after the change.
 */
export function improvePlanet(id: Need["id"] | Upgrade["id"]): Promise<Planet> {
  planet = {
    ...planet,
    needs: planet.needs.map((need) => (need.id === id ? meetNeed(need) : need)),
    upgrades: planet.upgrades.map((upgrade) => (upgrade.id === id ? raiseLevel(upgrade) : upgrade)),
  };
  return Promise.resolve(planet);
}
