import { HERO_SUMMARIES } from "@/lib/data/heroes";
import type { HeroId } from "@/types/hero";

import type { Avatar, Power } from "../types";

/** How much more each level costs than the one before. */
const PRICE_GROWTH = 1.5;

/** Mock data. It lives here so that changes survive a visit to another screen. */
let avatar: Avatar = {
  heroId: "orun",
  level: 12,
  element: "Spirit",
  health: 64,
  maxHealth: 100,
  healCost: { medicine: 20 },
  powers: [
    {
      id: "shot",
      name: "Sunseed",
      description: "Hits from far away",
      input: "D",
      level: 4,
      cost: { money: 300 },
    },
    {
      id: "rising",
      name: "Waking roots",
      description: "Knocks jumping enemies out of the air",
      input: "Down + D",
      level: 3,
      cost: { money: 250 },
    },
    {
      id: "rush",
      name: "Feather step",
      description: "Closes the distance in one blow",
      input: "Forward + D",
      level: 2,
      cost: { money: 200 },
    },
    {
      id: "super",
      name: "Breath of Verdara",
      description: "The strongest one, needs full power",
      input: "E",
      level: 1,
      cost: { money: 900, coins: 10 },
    },
  ],
};

/**
 * Raises a power by one level and sets the next price.
 *
 * @param power - The power before the upgrade.
 * @returns The power after it.
 */
function raiseLevel(power: Power): Power {
  const money = Math.round((power.cost.money ?? 0) * PRICE_GROWTH);
  return { ...power, level: power.level + 1, cost: { ...power.cost, money } };
}

/**
 * Loads the player's avatar. Levels and wounds move along when the player
 * chooses another hero.
 *
 * @param heroId - The hero the player fights with.
 * @returns The avatar.
 */
export function fetchAvatar(heroId: HeroId): Promise<Avatar> {
  const { element, powers } = HERO_SUMMARIES[heroId];
  avatar = {
    ...avatar,
    heroId,
    element,
    powers: avatar.powers.map((power) => ({ ...power, name: powers[power.id] })),
  };
  return Promise.resolve(avatar);
}

/**
 * Heals every wound. Paying for it is up to the caller.
 *
 * @returns The avatar after healing.
 */
export function healAvatar(): Promise<Avatar> {
  avatar = { ...avatar, health: avatar.maxHealth };
  return Promise.resolve(avatar);
}

/**
 * Raises one power by a level. Paying for it is up to the caller.
 *
 * @param id - The power.
 * @returns The avatar after the upgrade.
 */
export function upgradePower(id: Power["id"]): Promise<Avatar> {
  avatar = {
    ...avatar,
    powers: avatar.powers.map((power) => (power.id === id ? raiseLevel(power) : power)),
  };
  return Promise.resolve(avatar);
}
