import { CHARACTERS } from "@The-Last-Worldguard/characters";

import chhaya from "@/assets/portraits/chhaya.webp";
import kankal from "@/assets/portraits/kankal.webp";
import raktima from "@/assets/portraits/raktima.webp";
import timir from "@/assets/portraits/timir.webp";
import { HERO_COLORS } from "@/lib/hero-colors";
import { cn } from "@/lib/utils";
import type { HeroId } from "@/types/hero";

const SOURCES: Readonly<Record<HeroId, string>> = {
  ronjoy: CHARACTERS.ronjoy.pictures.portrait,
  himani: CHARACTERS.himani.pictures.portrait,
  bijoya: CHARACTERS.bijoya.pictures.portrait,
  kankal,
  surjo: CHARACTERS.surjo.pictures.portrait,
  dipti: CHARACTERS.dipti.pictures.portrait,
  raktima,
  timir,
  chhaya,
  jyoti: CHARACTERS.jyoti.pictures.portrait,
};

/** The pictures' own size, in both directions. */
const SIZE = 256;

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
 * <HeroPortrait heroId="himani" alt="Himani" className="size-26" />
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
      <img
        src={SOURCES[heroId]}
        alt={alt}
        width={SIZE}
        height={SIZE}
        draggable={false}
        className="size-full"
      />
    </div>
  );
}
