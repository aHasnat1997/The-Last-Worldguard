import { hasServer, send } from "@/lib/api/client";
import { HERO_IDS, HERO_SUMMARIES } from "@/lib/data/heroes";
import { openBattle } from "@/stores/server-player";
import type { HeroId } from "@/types/hero";
import type { Challenge } from "@/types/match";
import type { ResourceAmounts } from "@/types/resource";

const STAKE = { food: 120, medicine: 40, money: 500 };
const PLAYER_LEVEL = 12;

/** What a battle needs to know about the player. */
export interface Attacker {
  /** The player's hero. */
  heroId: HeroId;
  /** What the player calls their planet. */
  planet: string;
  /** The planet whose scenery their battleground has. */
  ground: string;
}

/** A planet the player can fight. */
export interface Opponent {
  /** The hero who guards it. */
  heroId: HeroId;
  /** How strong they are. */
  level: number;
}

/** Mock data: how strong each hero is as an opponent. */
const LEVELS: Readonly<Record<HeroId, number>> = {
  orun: 13,
  gorath: 12,
  aurelia: 13,
  kallista: 11,
  vesper: 14,
  himani: 13,
  kankal: 12,
  raktima: 12,
  timir: 14,
  chhaya: 11,
};

/** Everything a player needs to know before a battle. */
interface Scouting {
  /** The player's level. */
  level: number;
  /** What the player would put in: the usual stake, or what is left of it. */
  stake: ResourceAmounts;
  /** What the other planet would put in. */
  opponentStake: ResourceAmounts;
  /** Every hero with their strength against this player. */
  opponents: readonly Opponent[];
}

/**
 * Loads levels and stakes.
 *
 * @returns Those of the server, or mock data in the demo.
 */
async function scout(): Promise<Scouting> {
  if (!hasServer) {
    const opponents = HERO_IDS.map((heroId) => ({ heroId, level: LEVELS[heroId] }));
    return { level: PLAYER_LEVEL, stake: STAKE, opponentStake: STAKE, opponents };
  }
  const answer = await send<Scouting>("GET", "/api/opponents");
  // In the order of the game, and only heroes that this version knows.
  const levels = new Map(answer.opponents.map(({ heroId, level }) => [heroId, level]));
  const opponents = HERO_IDS.map((heroId) => ({ heroId, level: levels.get(heroId) ?? answer.level }));
  return { ...answer, opponents };
}

/**
 * Loads all planets of the galaxy with their guardians.
 *
 * @returns One opponent for each planet, the player's own included.
 */
export async function fetchOpponents(): Promise<readonly Opponent[]> {
  return (await scout()).opponents;
}

/**
 * Prepares the battle against the planet the player has chosen.
 *
 * @param attacker - The player's side.
 * @param opponentId - The hero who guards the other planet.
 * @returns The battle. Round 1 is on the other planet and round 2 on the player's.
 */
export async function fetchBattle(
  { heroId, planet, ground }: Attacker,
  opponentId: HeroId,
): Promise<Challenge> {
  const { planet: rival } = HERO_SUMMARIES[opponentId];
  const { level, stake, opponentStake, opponents } = await scout();
  const rivalLevel = opponents.find((opponent) => opponent.heroId === opponentId)?.level ?? level;
  return {
    player: { heroId, planet, level, stake },
    opponent: { heroId: opponentId, planet: rival, level: rivalLevel, stake: opponentStake },
    grounds: [
      { planet: rival, scenery: rival },
      { planet, scenery: ground },
    ],
  };
}

/**
 * Accepts a battle. With a server this takes the stake there.
 *
 * @param battle - What {@link fetchBattle} prepared.
 * @returns The battle to fight, with the levels and stakes that count.
 */
export async function acceptBattle(battle: Challenge): Promise<Challenge> {
  if (!hasServer) return battle;
  const { player, opponent } = battle;
  const { id, playerLevel, opponentLevel, stake, opponentStake } = await openBattle(opponent.heroId);
  return {
    ...battle,
    id,
    player: { ...player, level: playerLevel, stake },
    opponent: { ...opponent, level: opponentLevel, stake: opponentStake },
  };
}
