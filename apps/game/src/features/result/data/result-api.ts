import type { Outcome } from "@/types/match";

import type { Progress } from "../types";

const MOCK_PROGRESS: Readonly<Record<Outcome, Progress>> = {
  won: { level: 12, experience: 850, goal: 1000 },
  lost: { level: 12, experience: 720, goal: 1000 },
};

/**
 * Loads the avatar's progress after a fight.
 *
 * @param outcome - How the fight ended.
 * @returns The progress.
 */
export function fetchProgress(outcome: Outcome): Promise<Progress> {
  return Promise.resolve(MOCK_PROGRESS[outcome]);
}
