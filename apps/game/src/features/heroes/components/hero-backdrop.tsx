import { GroundImage } from "@/components/game/ground-image";
import { HeroImage } from "@/components/game/hero-image";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { HERO_COLORS } from "@/lib/hero-colors";
import { cn } from "@/lib/utils";
import type { HeroId } from "@/types/hero";

/** Props for {@link HeroBackdrop}. */
export interface HeroBackdropProps {
  /** The hero to show. */
  heroId: HeroId;
}

/**
 * The hero standing in the arena of their planet. These are
 * layers of one picture, which is why they use absolute positions.
 *
 * @param props - See {@link HeroBackdropProps}.
 * @returns The picture.
 */
export function HeroBackdrop({ heroId }: HeroBackdropProps) {
  const colors = HERO_COLORS[heroId];
  const { name, planet } = HERO_SUMMARIES[heroId];

  return (
    <>
      <div aria-hidden className={cn("absolute inset-0 -z-10 overflow-hidden", colors.background)}>
        <GroundImage planet={planet} className="object-bottom" />
        <div className="absolute inset-0 mist" />
        {/* Darkens both sides, where the text is. */}
        <div className="absolute inset-y-0 left-0 w-9/20 bg-linear-to-r from-ink/80 via-ink/70 via-70% to-transparent max-sm:w-full max-sm:to-ink/60" />
        <div className="absolute inset-y-0 right-0 w-1/2 bg-linear-to-l from-ink/75 via-ink/65 via-70% to-transparent max-sm:hidden" />
      </div>
      <HeroImage
        heroId={heroId}
        alt={`${name}, full figure`}
        className="pointer-events-none absolute bottom-0 left-1/2 h-182 max-h-full w-auto max-w-none -translate-x-[calc(50%+1.9375rem)] max-sm:hidden"
      />
    </>
  );
}
