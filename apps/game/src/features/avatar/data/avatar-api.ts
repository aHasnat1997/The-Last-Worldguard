import { hasServer } from "@/lib/api/client";
import { overlay, type ServerPlayer } from "@/lib/api/player";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { changeServerPlayer, fetchServerPlayer } from "@/stores/server-player";
import type { HeroId } from "@/types/hero";

import type { Avatar, Power } from "../types";

/** How much more each level costs than the one before. */
const PRICE_GROWTH = 1.5;

/** The avatar of the demo. With a server, the server's numbers replace these. */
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
export async function fetchAvatar(heroId: HeroId): Promise<Avatar> {
  const { element, powers } = HERO_SUMMARIES[heroId];
  avatar = {
    ...avatar,
    heroId,
    element,
    powers: avatar.powers.map((power) => ({ ...power, name: powers[power.id] })),
  };
  return hasServer ? update(await fetchServerPlayer()) : avatar;
}

/**
 * Takes over the numbers of the server.
 *
 * @param player - The player as the server knows them.
 * @returns The avatar with these numbers.
 */
function update({ progress, avatar: { powers, ...body } }: ServerPlayer): Avatar {
  avatar = {
    ...avatar,
    ...body,
    level: progress.level,
    powers: overlay(avatar.powers, powers),
  };
  return avatar;
}

/**
 * Heals every wound. In the demo, paying for it is up to the caller.
 *
 * @returns The avatar after healing.
 */
export async function healAvatar(): Promise<Avatar> {
  if (hasServer) return update(await changeServerPlayer("heal"));
  avatar = { ...avatar, health: avatar.maxHealth };
  return avatar;
}

/**
 * Raises one power by a level. In the demo, paying for it is up to the caller.
 *
 * @param id - The power.
 * @returns The avatar after the upgrade.
 */
export async function upgradePower(id: Power["id"]): Promise<Avatar> {
  if (hasServer) return update(await changeServerPlayer(`powers/${id}/upgrade`));
  avatar = {
    ...avatar,
    powers: avatar.powers.map((power) => (power.id === id ? raiseLevel(power) : power)),
  };
  return avatar;
}
