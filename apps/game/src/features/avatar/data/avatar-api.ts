import type { Avatar, Power } from "../types";

/** How much more each level costs than the one before. */
const PRICE_GROWTH = 1.5;

/** Mock data. It lives here so that changes survive a visit to another screen. */
let avatar: Avatar = {
  heroId: "rudro",
  level: 12,
  element: "Fire",
  health: 64,
  maxHealth: 100,
  healCost: { medicine: 20 },
  powers: [
    {
      id: "ember-shot",
      name: "Ember shot",
      description: "Throws a ball of fire across the ground",
      input: "Down, forward, punch",
      level: 4,
      cost: { money: 300 },
    },
    {
      id: "rising-flare",
      name: "Rising flare",
      description: "Knocks jumping enemies out of the air",
      input: "Forward, down, punch",
      level: 3,
      cost: { money: 250 },
    },
    {
      id: "comet-rush",
      name: "Comet rush",
      description: "Charges through the enemy",
      input: "Down, back, kick",
      level: 2,
      cost: { money: 200 },
    },
    {
      id: "zarok-burning",
      name: "Zarok burning",
      description: "Super power, needs a full ring",
      input: "Both punches",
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
 * Loads the player's avatar.
 *
 * @returns The avatar.
 */
export function fetchAvatar(): Promise<Avatar> {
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
