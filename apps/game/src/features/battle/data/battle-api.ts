import { HERO_IDS, HERO_SUMMARIES } from "@/lib/data/heroes";
import type { HeroId } from "@/types/hero";
import type { Challenge } from "@/types/match";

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

/**
 * Loads all planets of the galaxy with their guardians.
 *
 * @returns One opponent for each planet, the player's own included.
 */
export function fetchOpponents(): Promise<readonly Opponent[]> {
  return Promise.resolve(HERO_IDS.map((heroId) => ({ heroId, level: LEVELS[heroId] })));
}

/**
 * Prepares the battle against the planet the player has chosen.
 *
 * @param attacker - The player's side.
 * @param opponentId - The hero who guards the other planet.
 * @returns The battle. Round 1 is on the other planet and round 2 on the player's.
 */
export function fetchBattle({ heroId, planet, ground }: Attacker, opponentId: HeroId): Promise<Challenge> {
  const { planet: rival } = HERO_SUMMARIES[opponentId];
  return Promise.resolve({
    player: { heroId, planet, level: PLAYER_LEVEL, stake: STAKE },
    opponent: { heroId: opponentId, planet: rival, level: LEVELS[opponentId], stake: STAKE },
    grounds: [
      { planet: rival, scenery: rival },
      { planet, scenery: ground },
    ],
  });
}
