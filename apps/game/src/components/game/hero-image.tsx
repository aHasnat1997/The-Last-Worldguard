import bijoya from "@/assets/heroes/bijoya.webp";
import chhaya from "@/assets/heroes/chhaya.webp";
import dipti from "@/assets/heroes/dipti.webp";
import himani from "@/assets/heroes/himani.webp";
import jyoti from "@/assets/heroes/jyoti.webp";
import kankal from "@/assets/heroes/kankal.webp";
import raktima from "@/assets/heroes/raktima.webp";
import ronjoy from "@/assets/heroes/ronjoy.webp";
import surjo from "@/assets/heroes/surjo.webp";
import timir from "@/assets/heroes/timir.webp";
import type { HeroId } from "@/types/hero";

const SOURCES: Readonly<Record<HeroId, string>> = {
  ronjoy,
  himani,
  bijoya,
  kankal,
  surjo,
  dipti,
  raktima,
  timir,
  chhaya,
  jyoti,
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
