import type { FightStatus } from "../types";

const MOCK_STATUS: FightStatus = {
  round: 2,
  secondsLeft: 42,
  hits: 7,
  fighters: {
    left: { health: 71, previousHealth: 71, power: 100, roundsWon: 1 },
    right: { health: 38, previousHealth: 54, power: 46, roundsWon: 0 },
  },
};

/**
 * Loads the state of the fight. Mock data: always the same moment.
 *
 * @returns The state to show.
 */
export function fetchFightStatus(): Promise<FightStatus> {
  return Promise.resolve(MOCK_STATUS);
}
