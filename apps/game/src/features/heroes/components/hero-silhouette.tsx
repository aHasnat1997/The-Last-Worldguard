import { HeroImage } from "@/components/game/hero-image";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { cn } from "@/lib/utils";
import type { HeroId } from "@/types/hero";

import { HERO_THEMES } from "../data/hero-themes";

/** Props for {@link HeroSilhouette}. */
export interface HeroSilhouetteProps {
  /** The hero to show. */
  heroId: HeroId;
}

/**
 * The hero's outline in a colored frame.
 *
 * @param props - See {@link HeroSilhouetteProps}.
 * @returns The picture.
 */
export function HeroSilhouette({ heroId }: HeroSilhouetteProps) {
  return (
    <div
      className={cn(
        "col-start-2 flex h-65.5 cut-corner justify-center short:h-38",
        HERO_THEMES[heroId].frame,
      )}
    >
      <HeroImage
        heroId={heroId}
        alt={`${HERO_SUMMARIES[heroId].name} in silhouette`}
        className="h-full w-auto py-1 brightness-0"
      />
    </div>
  );
}
