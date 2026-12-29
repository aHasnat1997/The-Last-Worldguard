import { HeroImage } from "@/components/game/hero-image";
import { cn } from "@/lib/utils";
import type { HeroId } from "@/types/hero";

/** Who stands where, from back to front. */
const LINEUP: readonly { heroId: HeroId; alt: string; className: string }[] = [
  { heroId: "himani", alt: "Himani, the ice avatar", className: "-bottom-10 left-50 w-150" },
  { heroId: "bijoya", alt: "Bijoya, the storm avatar", className: "-bottom-10 left-190 w-150" },
  { heroId: "ronjoy", alt: "Ronjoy, the fire avatar", className: "-bottom-24 left-110 w-170" },
];

/**
 * Three heroes side by side, standing on the bottom edge of the screen.
 *
 * They overlap and run off the screen on purpose, which is why this picture is
 * layered with absolute positions instead of a grid.
 *
 * @returns The picture.
 */
export function HeroLineup() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute right-0 bottom-0 h-45 w-320 origin-bottom-right short:scale-75">
        {LINEUP.map(({ heroId, alt, className }) => (
          <HeroImage
            key={heroId}
            heroId={heroId}
            alt={alt}
            className={cn("absolute max-w-none", className)}
          />
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-62.5 bg-linear-to-t from-ink from-30% to-transparent" />
    </div>
  );
}
