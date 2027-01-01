import { HeroPortrait } from "@/components/game/hero-portrait";
import { RoundPips } from "@/components/game/round-pips";
import { StatBar } from "@/components/ui/stat-bar";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { cn } from "@/lib/utils";
import type { HeroId, Side } from "@/types/hero";

import type { FighterStatus } from "../types";

/** Props for {@link FighterHud}. */
export interface FighterHudProps {
  /** The fighter's hero. */
  heroId: HeroId;
  /** The name of the planet they fight for. */
  planet: string;
  /** The fighter's health and rounds. */
  status: FighterStatus;
  /** How many rounds the match has. */
  totalRounds: number;
  /** The side of the screen. The right side is a mirror image. */
  side: Side;
}

/**
 * A fighter's portrait, name, health and rounds. Both players use this same
 * component.
 *
 * @param props - See {@link FighterHudProps}.
 * @returns The fighter's part of the HUD.
 */
export function FighterHud({ heroId, planet, status, totalRounds, side }: FighterHudProps) {
  const { name } = HERO_SUMMARIES[heroId];
  const isRight = side === "right";

  return (
    <section aria-label={name} className={cn("flex min-w-0", isRight && "flex-row-reverse")}>
      <HeroPortrait heroId={heroId} alt="" className="relative z-10 max-sm:size-16" />
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-1 pt-0.5",
          isRight ? "-mr-4 items-end" : "-ml-4 items-start",
        )}
      >
        <p
          className={cn(
            "flex items-baseline gap-3 px-7 whitespace-nowrap text-lift",
            isRight && "flex-row-reverse",
          )}
        >
          <span className="lettering text-body">{name}</span>
          <span className="text-caption font-medium max-sm:hidden">{planet}</span>
        </p>
        <StatBar
          label={`${name}'s health`}
          value={status.health}
          previousValue={status.previousHealth}
          tone={isRight ? "frost" : "brass"}
          size="lg"
          side={side}
          className="w-full"
        />
        <div className="px-7 pt-1.5">
          <RoundPips won={status.roundsWon} total={totalRounds} side={side} />
        </div>
      </div>
    </section>
  );
}
