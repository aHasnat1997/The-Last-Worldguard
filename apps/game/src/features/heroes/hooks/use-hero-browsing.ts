import { useState } from "react";
import { useLocation, useNavigate } from "react-router";

import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { getHeroPath, HERO_IDS } from "@/lib/data/heroes";
import type { HeroId } from "@/types/hero";

/** What {@link useHeroBrowsing} returns. */
export interface HeroBrowsing {
  /** The hero on the left arrow key. */
  previous: HeroId;
  /** The hero on the right arrow key. */
  next: HeroId;
  /** Returns to the screen the player came from. */
  goBack: () => void;
}

/**
 * Moves between the hero pages with the arrow keys, and back with Esc.
 *
 * @param heroId - The hero on screen.
 * @returns The neighbors and the way back.
 * @example
 * const { previous, next, goBack } = useHeroBrowsing("rudro");
 */
export function useHeroBrowsing(heroId: HeroId): HeroBrowsing {
  const navigate = useNavigate();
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
  // Replacing keeps "back" pointing at the screen before the hero pages.
  const open = (id: HeroId) => void navigate(getHeroPath(id), { replace: true });

  useMenuNavigation({
    count: 0,
    onBack: goBack,
    shortcuts: { arrowleft: () => open(previous), arrowright: () => open(next) },
  });

  return { previous, next, goBack };
}
