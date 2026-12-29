import { PLANET_LOOKS, type PlanetLookId } from "@/lib/data/planet-looks";

/** The pictures' own size. Reserves the right space before they load. */
const PICTURE = { width: 800, height: 780 } as const;

/** Props for {@link PlanetImage}. */
export interface PlanetImageProps {
  /** Which look to show. */
  look: PlanetLookId;
  /** Describes the picture. Pass "" when nearby text already says it. */
  alt: string;
  /** Extra classes for size and position. */
  className?: string;
}

/**
 * A planet seen from space.
 *
 * @param props - See {@link PlanetImageProps}.
 * @returns The picture.
 * @example
 * <PlanetImage look="frozen" alt="" className="h-auto w-40" />
 */
export function PlanetImage({ look, alt, className }: PlanetImageProps) {
  return (
    <img
      src={PLANET_LOOKS[look].source}
      alt={alt}
      {...PICTURE}
      draggable={false}
      className={className}
    />
  );
}
