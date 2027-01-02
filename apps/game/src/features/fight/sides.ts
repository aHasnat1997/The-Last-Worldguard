import type { Side } from "@/types/hero";
import type { Challenge, Contender } from "@/types/match";

/**
 * Tells who stands where. The player is on the left, except in an online fight
 * against somebody who already stands there.
 *
 * @param challenge - The fight.
 * @returns Both contenders, and the player's own side.
 */
export function getSides(challenge: Challenge): Record<Side, Contender> & { own: Side } {
  const { player, opponent, online } = challenge;
  return online?.side === "right"
    ? { left: opponent, right: player, own: "right" }
    : { left: player, right: opponent, own: "left" };
}

/**
 * Tells what to write next to a fighter's name.
 *
 * @param contender - The fighter.
 * @param isOwn - Whether the player controls them.
 * @returns The person who plays in an online fight, or else the planet.
 */
export function getLabel({ name, planet }: Contender, isOwn: boolean): string {
  if (name === undefined) return planet;
  return isOwn ? `${name} (you)` : name;
}
