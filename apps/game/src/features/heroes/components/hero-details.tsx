import { HeroImage } from "@/components/game/hero-image";
import { cn } from "@/lib/utils";

import { HERO_THEMES } from "../data/hero-themes";
import type { Hero, HeroDetail } from "../types";

/** Props for {@link HeroDetails}. */
export interface HeroDetailsProps {
  /** The hero to look at closely. */
  hero: Hero;
}

/**
 * Close-ups of the parts that make a hero easy to recognize.
 *
 * @param props - See {@link HeroDetailsProps}.
 * @returns The pictures.
 */
export function HeroDetails({ hero }: HeroDetailsProps) {
  return (
    <div className="relative col-start-2 row-start-3 mb-2.5 grid w-full grid-cols-2 gap-2.5 self-end text-ink max-sm:mt-auto short:mb-0 short:w-60 short:justify-self-end">
      {hero.details.map(({ caption, crop }) => (
        <figure key={caption}>
          <div
            className={cn(
              "relative aspect-19/15 cut-corner overflow-hidden",
              HERO_THEMES[hero.id].detail,
            )}
          >
            <Closeup hero={hero} crop={crop} />
          </div>
          <figcaption className="mt-1.5 text-caption font-medium">{caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/**
 * The hero's picture, moved so that only one part shows in the frame.
 *
 * @param props - The hero and the part to show.
 * @returns The picture. The caption already describes it.
 */
function Closeup({ hero, crop }: { hero: Hero; crop: HeroDetail["crop"] }) {
  const toPercent = (value: number) => `${String(value)}%`;
  return (
    <div
      className="absolute"
      style={{
        left: toPercent(crop.left),
        top: toPercent(crop.top),
        width: toPercent(crop.width),
      }}
    >
      <HeroImage heroId={hero.id} alt="" className="h-auto w-full max-w-none" />
    </div>
  );
}
