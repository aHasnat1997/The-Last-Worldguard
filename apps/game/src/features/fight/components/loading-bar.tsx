import { HERO_COLORS } from "@/lib/hero-colors";
import { cn } from "@/lib/utils";
import type { HeroId, Side } from "@/types/hero";

/** Each half grows from its own edge of the screen to the middle. */
const HALVES: Readonly<Record<Side, string>> = { left: "origin-left", right: "origin-right" };

/** Props for {@link LoadingBar}. */
export interface LoadingBarProps {
  /** How much has arrived, from 0 to 1. */
  share: number;
  /** The hero on each side, whose colors the bar takes. */
  heroes: Readonly<Record<Side, HeroId>>;
}

/**
 * Shows how much of a fight has arrived: the power of both heroes runs towards
 * each other, and the fight starts when they meet.
 *
 * @param props - See {@link LoadingBarProps}.
 * @returns The bar.
 */
export function LoadingBar({ share, heroes }: LoadingBarProps) {
  const percent = Math.round(share * 100);
  return (
    <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-4 max-sm:gap-2">
      <div
        role="progressbar"
        aria-label="Loading the fight"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="contents"
      >
        {(["left", "right"] as const).map((side) => (
          <div
            key={side}
            className={cn(
              "h-5 overflow-hidden border-3 border-ink bg-steel short:h-4",
              side === "left" ? "-skew-x-20" : "order-last skew-x-20",
              HERO_COLORS[heroes[side]].name,
            )}
          >
            <div
              className={cn(
                "h-full bg-current transition-transform duration-300 motion-reduce:transition-none",
                HALVES[side],
              )}
              style={{ transform: `scaleX(${String(share)})` }}
            />
          </div>
        ))}
      </div>
      <p aria-hidden className="min-w-32 text-center max-sm:min-w-24">
        <span className="block lettering text-outline text-name tabular-nums">{percent}%</span>
      </p>
    </div>
  );
}
