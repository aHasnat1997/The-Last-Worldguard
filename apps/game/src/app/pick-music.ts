import type { MusicName } from "@/lib/audio/sound-files";
import type { MatchState } from "@/stores/match-store";

const FIGHT_PAGES: readonly string[] = ["/fight", "/result"];

/**
 * Finds the music of a page.
 *
 * @param pathname - The address of the page.
 * @param match - The state of the fight.
 * @returns The music, or null while a running fight chooses its own.
 */
export function pickMusic(
  pathname: string,
  { challenge, outcome }: Pick<MatchState, "challenge" | "outcome">,
): MusicName | null {
  if (!FIGHT_PAGES.includes(pathname) || !challenge) return "theme";
  return outcome;
}
