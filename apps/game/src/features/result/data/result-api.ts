import type { ServerPlayer } from "@/lib/api/player";
import { fetchServerPlayer, finishBattle } from "@/stores/server-player";
import type { Challenge, Outcome } from "@/types/match";

/**
 * Loads the player after a fight. This also reports the outcome of a battle,
 * which pays the winner. Reporting it twice changes nothing, so it is safe to
 * try again. The server has already seen the end of an online fight by itself.
 *
 * @param challenge - The fight.
 * @param outcome - How the fight ended.
 * @returns The player, with the new balance, progress and needs.
 */
export function fetchAftermath({ id }: Challenge, outcome: Outcome): Promise<ServerPlayer> {
  return id === undefined ? fetchServerPlayer() : finishBattle(id, outcome);
}
