import { KeyHint } from "@/components/ui/key-hint";
import { getHeroPath, HERO_SUMMARIES } from "@/lib/data/heroes";
import type { HeroId } from "@/types/hero";

import { useHeroBrowsing } from "../hooks/use-hero-browsing";

/** Props for {@link HeroNav}. */
export interface HeroNavProps {
  /** The hero on screen. */
  heroId: HeroId;
}

/**
 * Links to the other heroes, the button that chooses this one, and the way back.
 *
 * @param props - See {@link HeroNavProps}.
 * @returns The navigation.
 */
export function HeroNav({ heroId }: HeroNavProps) {
  const { previous, next, isChosen, choose, goBack } = useHeroBrowsing(heroId);

  return (
    <nav
      aria-label="Heroes"
      className="relative col-start-2 flex flex-wrap justify-between gap-x-4 max-md:gap-x-2 max-sm:-order-1"
    >
      <KeyHint keyName="←" to={getHeroPath(previous)} replace>
        {HERO_SUMMARIES[previous].name}
      </KeyHint>
      <KeyHint keyName="→" to={getHeroPath(next)} replace>
        {HERO_SUMMARIES[next].name}
      </KeyHint>
      <KeyHint keyName="Esc" onClick={goBack}>
        Back
      </KeyHint>
      <div className="w-full" aria-live="polite">
        {isChosen ? (
          <p className="touch-target inline-flex items-center font-extrabold uppercase">
            ✓ Your avatar
          </p>
        ) : (
          <KeyHint keyName="C" onClick={choose}>
            Choose {HERO_SUMMARIES[heroId].name}
          </KeyHint>
        )}
      </div>
    </nav>
  );
}
