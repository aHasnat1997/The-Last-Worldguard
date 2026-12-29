import { useState } from "react";
import { useLocation, useNavigate } from "react-router";

import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { getHeroPath, HERO_IDS } from "@/lib/data/heroes";
import { usePlayerStore } from "@/stores/player-store";
import type { HeroId } from "@/types/hero";

/** What {@link useHeroBrowsing} returns. */
export interface HeroBrowsing {
  /** The hero on the left arrow key. */
  previous: HeroId;
  /** The hero on the right arrow key. */
  next: HeroId;
  /** Whether the player fights with the hero on screen. */
  isChosen: boolean;
  /** Makes the hero on screen the one the player fights with. */
  choose: () => void;
  /** Returns to the screen the player came from. */
  goBack: () => void;
}

/**
 * Moves between the hero pages with the arrow keys, chooses one with C, and
 * goes back with Esc.
 *
 * @param heroId - The hero on screen.
 * @returns The neighbors, the player's choice and the way back.
 * @example
 * const { previous, next, isChosen, choose, goBack } = useHeroBrowsing("ronjoy");
 */
export function useHeroBrowsing(heroId: HeroId): HeroBrowsing {
  const navigate = useNavigate();
  const isChosen = usePlayerStore((player) => player.heroId === heroId);
  const chooseHero = usePlayerStore((player) => player.chooseHero);
  // Someone who opened the link directly has no earlier screen in the game.
  // Remembered from the first render, because every switch changes the key.
  const { key } = useLocation();
  const [hasEarlierScreen] = useState(key !== "default");

  const position = HERO_IDS.indexOf(heroId);
  const neighbor = (step: number) =>
    HERO_IDS[(position + step + HERO_IDS.length) % HERO_IDS.length] ?? heroId;
  const previous = neighbor(-1);
  const next = neighbor(1);
  const goBack = () => void (hasEarlierScreen ? navigate(-1) : navigate("/"));
  const choose = () => chooseHero(heroId);
  // Replacing keeps "back" pointing at the screen before the hero pages.
  const open = (id: HeroId) => void navigate(getHeroPath(id), { replace: true });

  useMenuNavigation({
    count: 0,
    onBack: goBack,
    shortcuts: {
      arrowleft: () => open(previous),
      arrowright: () => open(next),
      c: choose,
    },
  });

  return { previous, next, isChosen, choose, goBack };
}
