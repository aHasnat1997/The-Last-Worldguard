import { DRAWN_HEROES } from "@The-Last-Worldguard/characters";

import type { HeroId } from "@/types/hero";

/** The pictures' own size. Reserves the right space before they load. */
const DRAWING = { width: 1035, height: 1200 } as const;

/** Props for {@link HeroImage}. */
export interface HeroImageProps {
  /** The hero to show. */
  heroId: HeroId;
  /** Describes the picture. Pass "" when nearby text already names the hero. */
  alt: string;
  /** Extra classes for size and position. */
  className?: string;
}

/**
 * A hero's full-body picture.
 *
 * @param props - See {@link HeroImageProps}.
 * @returns The image.
 * @example
 * <HeroImage heroId="orun" alt="Orun in fighting stance" className="w-130" />
 */
export function HeroImage({ heroId, alt, className }: HeroImageProps) {
  return (
    <img src={DRAWN_HEROES[heroId].pictures.figure} alt={alt} {...DRAWING} draggable={false} className={className} />
  );
}
