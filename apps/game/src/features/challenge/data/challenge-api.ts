import { HERO_IDS, HERO_SUMMARIES } from "@/lib/data/heroes";
import type { HeroId } from "@/types/hero";
import type { Challenge } from "@/types/match";

const STAKE = { food: 120, medicine: 40, money: 500 };
const PLAYER_LEVEL = 12;

/** Mock data: how strong each hero is as an opponent. */
const LEVELS: Readonly<Record<HeroId, number>> = {
  ronjoy: 12,
  himani: 13,
  bijoya: 11,
  kankal: 12,
  surjo: 13,
  dipti: 14,
  raktima: 12,
  timir: 14,
  chhaya: 11,
  jyoti: 13,
};

/** How many challenges the player has turned down. The other heroes take turns. */
let declined = 0;

/**
 * Loads the challenge that is waiting for an answer.
 *
 * @param heroId - The player's hero, who never fights against themselves.
 * @returns The challenge, or null when no planet is challenging the player.
 */
export function fetchChallenge(heroId: HeroId): Promise<Challenge | null> {
  const opponents = HERO_IDS.filter((id) => id !== heroId);
  const opponentId = opponents[declined % opponents.length];
  if (!opponentId) return Promise.resolve(null);
  return Promise.resolve({
    player: { heroId, level: PLAYER_LEVEL, stake: STAKE },
    opponent: { heroId: opponentId, level: LEVELS[opponentId], stake: STAKE },
    grounds: [HERO_SUMMARIES[opponentId].planet, HERO_SUMMARIES[heroId].planet],
  });
}

/**
 * Turns down the current challenge. Another planet takes its place.
 *
 * @returns Nothing, once the answer has been sent.
 */
export function declineChallenge(): Promise<void> {
  declined += 1;
  return Promise.resolve();
}
