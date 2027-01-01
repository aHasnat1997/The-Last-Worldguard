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
