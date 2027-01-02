import { useEffect } from "react";
import { matchPath, useLocation } from "react-router";

import { warmUpFight } from "@/features/fight";
import { HERO_SUMMARIES, isHeroId } from "@/lib/data/heroes";
import { useOnlineStore } from "@/stores/online-store";
import { selectGround, usePlayerStore } from "@/stores/player-store";
import { useSessionStore } from "@/stores/session-store";

/** Milliseconds the page gets for its own pictures before the next fight is loaded. */
const HEAD_START = 2500;

/**
 * Loads the next fight while the player is still in the menus: their own hero
 * on every screen, and the opponent as soon as one is likely.
 *
 * @returns Nothing to show.
 */
export function EarlyLoader() {
  const { pathname } = useLocation();
  const isSignedIn = useSessionStore((state) => state.account !== null);
  const heroId = usePlayerStore((state) => state.heroId);
  const ground = usePlayerStore(selectGround);
  const challenger = useOnlineStore((state) => state.invitations[0]?.from.heroId);
  const chosen = matchPath("/battle/:heroId", pathname)?.params.heroId ?? "";
  const rival = isHeroId(chosen) ? chosen : challenger;

  useEffect(() => {
    if (!isSignedIn) return;
    const timer = setTimeout(
      () => warmUpFight([heroId], [ground]),
      HEAD_START,
    );
    return () => clearTimeout(timer);
  }, [isSignedIn, heroId, ground]);
  // At once, because the fight can start with the next click.
  useEffect(() => {
    if (isSignedIn && rival) warmUpFight([rival, heroId], [HERO_SUMMARIES[rival].planet, ground]);
  }, [isSignedIn, rival, heroId, ground]);

  return null;
}
