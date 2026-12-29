import { HeroImage } from "@/components/game/hero-image";
import { HERO_COLORS } from "@/lib/hero-colors";
import { cn } from "@/lib/utils";
import type { HeroId } from "@/types/hero";

/** Props for {@link HeroPortrait}. */
export interface HeroPortraitProps {
  /** The hero to show. */
  heroId: HeroId;
  /** Describes the picture. Pass "" when nearby text already names the hero. */
  alt: string;
  /** Extra classes, usually a size. */
  className?: string;
}

/**
 * A hero's face in a circle.
 *
 * @param props - See {@link HeroPortraitProps}.
 * @returns The portrait.
 * @example
 * <HeroPortrait heroId="tushar" alt="Tushar" className="size-26" />
 */
export function HeroPortrait({ heroId, alt, className }: HeroPortraitProps) {
  return (
    <div
      className={cn(
        "relative size-26 shrink-0 overflow-hidden rounded-full border-5 border-ink",
        HERO_COLORS[heroId].background,
        className,
      )}
    >
      {/* Zooms in on the face, which is in the same place in all drawings. */}
      <HeroImage
        heroId={heroId}
        alt={alt}
        className="absolute top-[-74%] left-[-204%] w-[508%] max-w-none"
      />
    </div>
  );
}
