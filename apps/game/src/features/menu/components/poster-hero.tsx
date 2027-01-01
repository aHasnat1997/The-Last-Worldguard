import { useCallback, useState } from "react";

import { wantsLessMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { HeroId } from "@/types/hero";

import { LivingFigure } from "./living-figure";

/** Heroes who have shown their action since the page was loaded. Seeing it on every way back to the menu would be tiring. */
const greeted = new Set<HeroId>();

/** Props for {@link PosterHero}. */
export interface PosterHeroProps {
  /** The hero to show. Give the component a new `key` with a new hero, because each one enters on their own. */
  heroId: HeroId;
}

/**
 * The hero of the main page: first an action, then they stand and breathe.
 *
 * @param props - See {@link PosterHeroProps}.
 * @returns The hero. It is as wide as its parent.
 */
export function PosterHero({ heroId }: PosterHeroProps) {
  const [hasAction] = useState(() => !greeted.has(heroId) && !wantsLessMotion());
  const greet = useCallback(() => void greeted.add(heroId), [heroId]);

  return (
    <div className={cn(!hasAction && "animate-rise")}>
      <LivingFigure heroId={heroId} hasAction={hasAction} onStart={greet} />
    </div>
  );
}
