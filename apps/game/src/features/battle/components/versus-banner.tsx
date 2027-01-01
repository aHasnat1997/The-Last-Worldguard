import { GroundImage } from "@/components/game/ground-image";
import { HeroImage } from "@/components/game/hero-image";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { HERO_COLORS } from "@/lib/hero-colors";
import { cn } from "@/lib/utils";
import type { HeroId, Side } from "@/types/hero";

/** The two halves leave a narrow slanted gap, where the dark background shows. */
const HALVES: Readonly<Record<Side, { clip: string; hero: string; mist: string }>> = {
  left: {
    clip: "[clip-path:polygon(0_0,52.2%_0,48.8%_100%,0_100%)]",
    hero: "left-1/4",
    mist: "[--mist-x:25%]",
  },
  right: {
    clip: "[clip-path:polygon(53.1%_0,100%_0,100%_100%,49.7%_100%)]",
    hero: "left-3/4 -scale-x-100",
    mist: "[--mist-x:75%]",
  },
};

/** Props for {@link VersusBanner}. */
export interface VersusBannerProps {
  /** The hero on each side. */
  heroes: Readonly<Record<Side, HeroId>>;
}

/**
 * Both heroes face to face, each in front of their own planet, split by a slanted line. The halves are layers of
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
              HALVES[side].mist,
              HERO_COLORS[heroes[side]].background,
            )}
          >
            <GroundImage planet={planet} className="object-[50%_35%]" />
            <div className="absolute inset-0 mist" />
            <HeroImage
              heroId={heroes[side]}
              alt={name}
              className={cn(
                "absolute -top-3 w-190 max-w-none -translate-x-1/2 max-md:w-130 short:-top-2 short:w-130",
                HALVES[side].hero,
              )}
            />
          </div>
        );
      })}
      <p className="absolute top-3/5 left-1/2 -translate-1/2">
        <span className="block lettering text-outline text-versus text-brass">VS</span>
      </p>
    </div>
  );
}
