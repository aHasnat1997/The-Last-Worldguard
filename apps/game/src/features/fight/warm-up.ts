import type { HeroId } from "@/types/hero";

/** What browsers tell about the connection. Not all of them do. */
interface Connection {
  /** Whether the player wants to save data. */
  saveData?: boolean;
}

/**
 * Loads what the next fight will probably need, in the background. Does
 * nothing for players who pay for every megabyte and save data.
 *
 * @param heroIds - The heroes who will probably fight, the most likely first.
 * @param planets - The planets whose battlegrounds will probably be shown.
 */
export function warmUpFight(heroIds: readonly HeroId[], planets: readonly string[]): void {
  const { connection } = navigator as Navigator & { connection?: Connection };
  if (connection?.saveData) return;
  // Not a part of the first page, like everything else that only a fight needs.
  import("./stage/warm-up")
    .then(({ warmUp }) => warmUp(heroIds, planets))
    // Nothing is lost: the fight loads it again and says so when that fails.
    .catch(() => undefined);
}
