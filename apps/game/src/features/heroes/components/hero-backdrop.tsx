import { HeroImage } from "@/components/game/hero-image";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { cn } from "@/lib/utils";
import type { HeroId } from "@/types/hero";

import { HERO_THEMES } from "../data/hero-themes";

/** Props for {@link HeroBackdrop}. */
export interface HeroBackdropProps {
  /** The hero to show. */
  heroId: HeroId;
}

/**
 * The hero standing on a slope in front of their own huge name. These are
 * layers of one picture, which is why they use absolute positions.
 *
 * @param props - See {@link HeroBackdropProps}.
 * @returns The picture.
 */
export function HeroBackdrop({ heroId }: HeroBackdropProps) {
  const theme = HERO_THEMES[heroId];
  const { name } = HERO_SUMMARIES[heroId];

  return (
    <>
      <div aria-hidden className={cn("absolute inset-0 -z-10 overflow-hidden", theme.page)}>
        <div
          className={cn(
            "absolute inset-0 [clip-path:polygon(0_85%,100%_65%,100%_100%,0_100%)]",
            theme.floor,
          )}
        />
        <div className="absolute top-49 left-1/2 w-305 -translate-x-1/2 max-sm:hidden short:top-1/4">
          <span className={cn("block lettering text-giant", theme.name)}>{name}</span>
        </div>
      </div>
      <HeroImage
        heroId={heroId}
        alt={`${name}, full figure`}
        className="pointer-events-none absolute bottom-0 left-1/2 h-182 max-h-full w-auto max-w-none -translate-x-[calc(50%+1.9375rem)] max-sm:hidden"
      />
    </>
  );
}
