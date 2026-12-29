import { useCallback } from "react";

import { GameScreen } from "@/components/game/game-screen";
import { AsyncView } from "@/components/ui/async-view";
import { useAsyncData } from "@/hooks/use-async-data";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { cn } from "@/lib/utils";
import type { HeroId } from "@/types/hero";

import { HERO_THEMES } from "../data/hero-themes";
import { fetchHero } from "../data/heroes-api";
import { HeroBackdrop } from "./hero-backdrop";
import { HeroDetails } from "./hero-details";
import { HeroNav } from "./hero-nav";
import { HeroProfile } from "./hero-profile";
import { HeroSilhouette } from "./hero-silhouette";

/** Props for {@link HeroPage}. */
export interface HeroPageProps {
  /** The hero to show. */
  heroId: HeroId;
}

/**
 * One layout for every hero; only the data and colors differ. The navigation
 * is outside the loading area, so it keeps the focus while heroes change.
 *
 * @param props - See {@link HeroPageProps}.
 * @returns The page.
 */
export function HeroPage({ heroId }: HeroPageProps) {
  const state = useAsyncData(useCallback(() => fetchHero(heroId), [heroId]));

  return (
    <GameScreen
      title={HERO_SUMMARIES[heroId].name}
      className={cn(
        "grid grid-cols-[21.25rem_24.375rem] grid-rows-[auto_auto_1fr] justify-between gap-y-4 px-12 pt-8.5 pb-7.5 max-md:grid-cols-[21.25rem_15rem] max-md:px-6 max-sm:flex max-sm:justify-start short:gap-y-1 short:py-3",
        HERO_THEMES[heroId].text,
      )}
    >
      <HeroSilhouette heroId={heroId} />
      {/* After the silhouette, so a raised fist reaches in front of its frame. */}
      <HeroBackdrop heroId={heroId} />
      <HeroNav heroId={heroId} />
      <AsyncView state={state}>
        {(hero) => (
          <>
            <HeroProfile hero={hero} />
            <HeroDetails hero={hero} />
          </>
        )}
      </AsyncView>
    </GameScreen>
  );
}
