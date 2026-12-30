import { CHARACTERS } from "@The-Last-Worldguard/characters";

import chhaya from "@/assets/heroes/chhaya.webp";
import kankal from "@/assets/heroes/kankal.webp";
import raktima from "@/assets/heroes/raktima.webp";
import timir from "@/assets/heroes/timir.webp";
import type { HeroId } from "@/types/hero";

const SOURCES: Readonly<Record<HeroId, string>> = {
  ronjoy: CHARACTERS.ronjoy.pictures.figure,
  himani: CHARACTERS.himani.pictures.figure,
  bijoya: CHARACTERS.bijoya.pictures.figure,
  kankal,
  surjo: CHARACTERS.surjo.pictures.figure,
  dipti: CHARACTERS.dipti.pictures.figure,
  raktima,
  timir,
  chhaya,
  jyoti: CHARACTERS.jyoti.pictures.figure,
};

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
 * <HeroImage heroId="ronjoy" alt="Ronjoy in fighting stance" className="w-130" />
 */
export function HeroImage({ heroId, alt, className }: HeroImageProps) {
  return (
    <img src={SOURCES[heroId]} alt={alt} {...DRAWING} draggable={false} className={className} />
  );
}
