import { hasServer } from "@/lib/api/client";
import { finishBattle } from "@/stores/server-player";
import type { Challenge, Outcome } from "@/types/match";
import type { Progress } from "@/types/progress";

const MOCK_PROGRESS: Readonly<Record<Outcome, Progress>> = {
  won: { level: 12, experience: 850, goal: 1000 },
  lost: { level: 12, experience: 720, goal: 1000 },
};

/**
 * Loads the avatar's progress after a fight. With a server this also reports
 * the outcome, which pays the winner. Reporting it twice changes nothing, so it
 * is safe to try again.
 *
 * @param challenge - The fight.
 * @param outcome - How the fight ended.
 * @returns The progress.
 */
export async function fetchProgress({ id }: Challenge, outcome: Outcome): Promise<Progress> {
  if (hasServer && id !== undefined) return (await finishBattle(id, outcome)).progress;
  return MOCK_PROGRESS[outcome];
}
