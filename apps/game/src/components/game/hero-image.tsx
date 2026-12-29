import bijli from "@/assets/heroes/bijli.svg";
import rudro from "@/assets/heroes/rudro.svg";
import tushar from "@/assets/heroes/tushar.svg";
import type { HeroId } from "@/types/hero";

const SOURCES: Readonly<Record<HeroId, string>> = { rudro, tushar, bijli };

/** The drawings' own size. Reserves the right space before they load. */
const DRAWING = { width: 1380, height: 1600 } as const;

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
 * <HeroImage heroId="rudro" alt="Rudro in fighting stance" className="w-130" />
 */
export function HeroImage({ heroId, alt, className }: HeroImageProps) {
  return (
    <img src={SOURCES[heroId]} alt={alt} {...DRAWING} draggable={false} className={className} />
  );
}
