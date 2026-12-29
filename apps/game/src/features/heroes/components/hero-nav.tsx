import { KeyHint } from "@/components/ui/key-hint";
import { getHeroPath, HERO_SUMMARIES } from "@/lib/data/heroes";
import type { HeroId } from "@/types/hero";

import { HERO_THEMES } from "../data/hero-themes";
import { useHeroBrowsing } from "../hooks/use-hero-browsing";

/** Props for {@link HeroNav}. */
export interface HeroNavProps {
  /** The hero on screen. */
  heroId: HeroId;
}

/**
 * Links to the other heroes and the way back.
 *
 * @param props - See {@link HeroNavProps}.
 * @returns The navigation.
 */
export function HeroNav({ heroId }: HeroNavProps) {
  const { previous, next, goBack } = useHeroBrowsing(heroId);
  const { link } = HERO_THEMES[heroId];

  return (
    <nav
      aria-label="Heroes"
      className="relative col-start-2 flex flex-wrap justify-between gap-x-4 max-md:gap-x-2 max-sm:-order-1"
    >
      <KeyHint keyName="←" to={getHeroPath(previous)} replace className={link}>
        {HERO_SUMMARIES[previous].name}
      </KeyHint>
      <KeyHint keyName="→" to={getHeroPath(next)} replace className={link}>
        {HERO_SUMMARIES[next].name}
      </KeyHint>
      <KeyHint keyName="Esc" onClick={goBack} className={link}>
        Back
      </KeyHint>
    </nav>
  );
}
