import type { Challenge, Contender } from "@/types/match";

const STAKE = { food: 120, medicine: 40, money: 500 };
const PLAYER: Contender = { heroId: "rudro", level: 12, stake: STAKE };

/** Mock data. The first entry is the current challenge. */
let queue: readonly Challenge[] = [
  {
    player: PLAYER,
    opponent: { heroId: "tushar", level: 13, stake: STAKE },
    grounds: ["Nivara", "Zarok"],
  },
  {
    player: PLAYER,
    opponent: { heroId: "bijli", level: 11, stake: STAKE },
    grounds: ["Tarshan", "Zarok"],
  },
];

/**
 * Loads the challenge that is waiting for an answer.
 *
 * @returns The challenge, or null when no planet is challenging the player.
 */
export function fetchChallenge(): Promise<Challenge | null> {
  return Promise.resolve(queue[0] ?? null);
}

/**
 * Turns down the current challenge. Another planet takes its place; the mock
 * planets take turns, so there is always one to look at.
 *
 * @returns Nothing, once the answer has been sent.
 */
export function declineChallenge(): Promise<void> {
  queue = [...queue.slice(1), ...queue.slice(0, 1)];
  return Promise.resolve();
}
