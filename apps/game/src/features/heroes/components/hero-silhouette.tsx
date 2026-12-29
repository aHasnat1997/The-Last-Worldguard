import bijli from "@/assets/silhouettes/bijli.webp";
import rudro from "@/assets/silhouettes/rudro.webp";
import tushar from "@/assets/silhouettes/tushar.webp";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { cn } from "@/lib/utils";
import type { HeroId } from "@/types/hero";

import { HERO_THEMES } from "../data/hero-themes";

const SOURCES: Readonly<Record<HeroId, string>> = { rudro, tushar, bijli };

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
        HERO_THEMES[heroId].silhouette,
      )}
    >
      <img
        src={SOURCES[heroId]}
        alt={`${HERO_SUMMARIES[heroId].name} in silhouette`}
        width={700}
        height={812}
        className="h-full w-auto py-1"
      />
    </div>
  );
}
