import { HeroImage } from "@/components/game/hero-image";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { HERO_COLORS } from "@/lib/hero-colors";
import { cn } from "@/lib/utils";
import type { HeroId, Side } from "@/types/hero";

/** The two halves leave a narrow slanted gap, where the dark background shows. */
const HALVES: Readonly<Record<Side, { clip: string; hero: string }>> = {
  left: {
    clip: "[clip-path:polygon(0_0,52.2%_0,48.8%_100%,0_100%)]",
    hero: "left-1/4",
  },
  right: {
    clip: "[clip-path:polygon(53.1%_0,100%_0,100%_100%,49.7%_100%)]",
    hero: "left-3/4",
  },
};

/** Props for {@link VersusBanner}. */
export interface VersusBannerProps {
  /** The hero on each side. */
  heroes: Readonly<Record<Side, HeroId>>;
}

/**
 * Both heroes face to face, split by a slanted line. The halves are layers of
 * one picture, which is why they use absolute positions.
 *
 * @param props - See {@link VersusBannerProps}.
 * @returns The banner.
 */
export function VersusBanner({ heroes }: VersusBannerProps) {
  return (
    <div className="relative min-h-45 flex-1 overflow-hidden bg-ink">
      {(["left", "right"] as const).map((side) => {
        const { name, planet } = HERO_SUMMARIES[heroes[side]];
        return (
          <div
            key={side}
            className={cn(
              "absolute inset-0",
              HALVES[side].clip,
              HERO_COLORS[heroes[side]].background,
            )}
          >
            <HeroImage
              heroId={heroes[side]}
              alt={`${name} of ${planet}`}
              className={cn(
                "absolute -top-13 w-190 max-w-none -translate-x-1/2 max-md:w-130 short:-top-9 short:w-130",
                HALVES[side].hero,
              )}
            />
          </div>
        );
      })}
      <p className="absolute top-3/5 left-1/2 -translate-1/2">
        <span className="block lettering text-outline text-versus text-sun">VS</span>
      </p>
    </div>
  );
}
