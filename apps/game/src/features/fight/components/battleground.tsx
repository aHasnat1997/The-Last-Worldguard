import rudroPunch from "@/assets/poses/rudro-punch.webp";
import tusharKnockedBack from "@/assets/poses/tushar-knocked-back.webp";
import { HeroImage } from "@/components/game/hero-image";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { cn } from "@/lib/utils";
import type { HeroId, Side } from "@/types/hero";

/** Heroes without a fighting pose use their standing picture. */
const POSES: Readonly<Partial<Record<HeroId, { src: string; action: string }>>> = {
  rudro: { src: rudroPunch, action: "landing a fire punch" },
  tushar: { src: tusharKnockedBack, action: "knocked back" },
};

/** Props for {@link Battleground}. */
export interface BattlegroundProps {
  /** The hero on each side. */
  heroes: Readonly<Record<Side, HeroId>>;
}

/**
 * A still picture of the fight. The Phaser scene will replace it. The figures
 * are layers of one picture, which is why they use absolute positions.
 *
 * @param props - See {@link BattlegroundProps}.
 * @returns The picture.
 */
export function Battleground({ heroes }: BattlegroundProps) {
  return (
    <div className="pointer-events-none absolute bottom-0 left-1/2 -z-10 h-125 w-320 origin-bottom -translate-x-1/2 max-md:scale-65 short:scale-70">
      {(["right", "left"] as const).map((side) => {
        const heroId = heroes[side];
        const pose = POSES[heroId];
        const { name } = HERO_SUMMARIES[heroId];
        const className = cn(
          "absolute bottom-11.5 h-112 w-auto max-w-none",
          side === "left" ? "left-42" : "left-141.5",
        );
        return (
          <div key={side}>
            <div
              className={cn(
                "absolute bottom-13 h-6.5 w-62.5 rounded-full bg-ink/60",
                side === "left" ? "left-50" : "left-165",
              )}
            />
            {pose ? (
              <img src={pose.src} alt={`${name} ${pose.action}`} className={className} />
            ) : (
              <HeroImage heroId={heroId} alt={`${name} fighting`} className={className} />
            )}
            {side === "right" && <Impact />}
          </div>
        );
      })}
    </div>
  );
}

/**
 * The burst where a punch lands, between the two fighters.
 *
 * @returns The drawing.
 */
function Impact() {
  return (
    <svg
      aria-hidden
      viewBox="-150 -150 300 300"
      strokeLinejoin="round"
      className="absolute bottom-57 left-141.5 size-57.5"
    >
      <path
        d="M0 -140L26 -62L92 -104L66 -34L144 -20L74 18L112 86L38 56L14 138L-20 62L-86 104L-60 30L-138 14L-66 -18L-108 -88L-34 -58Z"
        strokeWidth={8}
        className="fill-ember stroke-ink"
      />
      <path
        d="M0 -82L16 -36L56 -58L38 -16L84 -8L42 14L62 50L22 34L8 80L-12 36L-50 58L-36 18L-80 8L-40 -12L-62 -50L-20 -34Z"
        className="fill-sun-light"
      />
    </svg>
  );
}
