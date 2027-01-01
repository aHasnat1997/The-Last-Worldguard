import { send } from "@/lib/api/client";
import type { ServerPlayer } from "@/lib/api/player";
import { track } from "@/lib/analytics";
import type { HeroId } from "@/types/hero";
import type { Outcome } from "@/types/match";
import type { ResourceAmounts } from "@/types/resource";

import { saveChoices } from "./choices-sync";
import { usePlayerStore } from "./player-store";

/** A battle as the server keeps it. */
export interface ServerBattle {
  /** Identifies the battle. */
  id: number;
  /** Open until the outcome is known. */
  status: Outcome | "open";
  /** The player's hero in it. */
  heroId: HeroId;
  /** The hero on the other side. */
  opponentId: HeroId;
  /** The player's level when it began. */
  playerLevel: number;
  /** The level of the other side. */
  opponentLevel: number;
  /** What the player put in. */
  stake: ResourceAmounts;
  /** What the other side put in. */
  opponentStake: ResourceAmounts;
  /** When it began, as an ISO date. */
  startedAt: string;
}

/** The answer to starting or finishing a battle. */
interface BattleAnswer {
  /** The battle after the change. */
  battle: ServerBattle;
  /** The player after the change. */
  player: ServerPlayer;
}

/**
 * Shows the balance and the needs of the server everywhere.
 *
 * @param player - The latest state of the player.
 * @returns The same player.
 */
export function acceptPlayer(player: ServerPlayer): ServerPlayer {
  const lowNeeds = player.planet.needs.filter(({ isLow }) => isLow).map(({ id }) => id);
  usePlayerStore.setState({ balance: player.balance, lowNeeds });
  return player;
}

/**
 * Loads the player from the server.
 *
 * @returns The player.
 */
export async function fetchServerPlayer(): Promise<ServerPlayer> {
  return acceptPlayer(await send("GET", "/api/player"));
}

/**
 * Buys something for the player. The server knows the price and takes it.
 *
 * @param change - What to do, such as "powers/shot/upgrade".
 * @returns The player after the change.
 */
export async function changeServerPlayer(change: string): Promise<ServerPlayer> {
  return acceptPlayer(await send("POST", `/api/player/${change}`));
}

/**
 * Starts a battle on the server and puts in the stake.
 *
 * @param opponentId - The hero to fight.
 * @returns The battle.
 */
export async function openBattle(opponentId: HeroId): Promise<ServerBattle> {
  // The server has to know the hero who fights.
  await saveChoices();
  const { battle, player } = await send<BattleAnswer>("POST", "/api/battles", { opponentId });
  acceptPlayer(player);
  track("battle_started", { hero: battle.heroId, opponent: opponentId, level: battle.playerLevel });
  return battle;
}

/**
 * Reports how a battle ended, which pays the winner. The same report twice pays once.
 *
 * @param id - The battle.
 * @param outcome - How it ended.
 * @returns The player afterwards.
 */
export async function finishBattle(id: number, outcome: Outcome): Promise<ServerPlayer> {
  const path = `/api/battles/${String(id)}/finish`;
  const { battle, player } = await send<BattleAnswer>("POST", path, { outcome });
  track("battle_finished", { hero: battle.heroId, opponent: battle.opponentId, outcome });
  return acceptPlayer(player);
}
