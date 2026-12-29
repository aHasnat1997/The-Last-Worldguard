import { HeroImage } from "@/components/game/hero-image";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { cn } from "@/lib/utils";
import type { HeroId } from "@/types/hero";

/** Where a hero stands in the picture. */
interface Place {
  /** The hero. */
  heroId: HeroId;
  /** Their size and position. Every face stays free, above the logo. */
  className: string;
}

/** The tallest shadows, right under the sky. */
const BACK: readonly Place[] = [
  { heroId: "chhaya", className: "bottom-27.5 left-71.5 w-130" },
  { heroId: "timir", className: "bottom-27 left-185 w-135" },
  { heroId: "jyoti", className: "bottom-12.5 left-115 w-160" },
];
/** Those who stand between the shadows and the light. */
const MIDDLE: readonly Place[] = [
  { heroId: "surjo", className: "bottom-5.5 left-50 w-125" },
  { heroId: "himani", className: "bottom-5.5 left-222 w-120" },
  { heroId: "kankal", className: "bottom-12 left-99.5 w-125" },
  { heroId: "raktima", className: "bottom-2 left-168 w-125" },
];
/** The three closest to the player. */
const FRONT: readonly Place[] = [
  { heroId: "dipti", className: "-bottom-15.5 left-83.5 w-120" },
  { heroId: "bijoya", className: "-bottom-26 left-205 w-125" },
  { heroId: "ronjoy", className: "-bottom-57 left-128.5 w-160" },
];
/** The rows from the farthest to the nearest. Farther rows are darker, like in mist. */
const ROWS = [
  { places: BACK, className: "brightness-60" },
  { places: MIDDLE, className: "brightness-80" },
  { places: FRONT, className: "brightness-110" },
] as const;
const NAMES = ROWS.flatMap(({ places }) => places.map(({ heroId }) => HERO_SUMMARIES[heroId].name));

/**
 * Every hero of the game, gathered in three rows like on a film poster.
 *
 * They overlap and run off the screen on purpose, which is why this picture is
 * layered with absolute positions instead of a grid.
 *
 * @returns The picture.
 */
export function HeroLineup() {
  return (
    <div
      role="img"
      aria-label={`The Worldguards: ${NAMES.join(", ")}`}
      className="pointer-events-none absolute inset-0 -z-10"
    >
      {/* A burning sky behind them, so that the dark figures stand out. */}
      <div className="fixed inset-0 bg-radial-[60%_75%_at_64%_38%] from-brass/55 via-blood/45 to-transparent" />
      <div className="absolute right-0 bottom-0 h-180 w-320 origin-bottom-right short:scale-75">
        {ROWS.map(({ places, className: light }, row) => (
          <div key={row} className="absolute inset-0">
            {places.map(({ heroId, className }) => (
              <HeroImage
                key={heroId}
                heroId={heroId}
                alt=""
                className={cn("absolute h-auto max-w-none drop-shadow-lg drop-shadow-ink", light, className)}
              />
            ))}
            {/* Mist that rises between this row and the next, across the widest windows. */}
            {row < ROWS.length - 1 && (
              <div className="absolute inset-y-0 -inset-x-full bg-linear-to-t from-blood-dark/70 via-blood-dark/30 via-50% to-transparent to-85%" />
            )}
          </div>
        ))}
      </div>
      <div className="absolute -inset-x-full bottom-0 h-75 bg-linear-to-t from-ink from-35% to-transparent" />
    </div>
  );
}
