import bijoya from "@/assets/portraits/bijoya.webp";
import chhaya from "@/assets/portraits/chhaya.webp";
import dipti from "@/assets/portraits/dipti.webp";
import himani from "@/assets/portraits/himani.webp";
import jyoti from "@/assets/portraits/jyoti.webp";
import kankal from "@/assets/portraits/kankal.webp";
import raktima from "@/assets/portraits/raktima.webp";
import ronjoy from "@/assets/portraits/ronjoy.webp";
import surjo from "@/assets/portraits/surjo.webp";
import timir from "@/assets/portraits/timir.webp";
import { HERO_COLORS } from "@/lib/hero-colors";
import { cn } from "@/lib/utils";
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
