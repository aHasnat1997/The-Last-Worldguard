import { HeroPortrait } from "@/components/game/hero-portrait";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ServerBattle } from "@/stores/server-player";

/** Props for {@link BattleHistory}. */
export interface BattleHistoryProps {
  /** The battles, newest first. */
  battles: readonly ServerBattle[];
}

/**
 * The player's latest battles.
 *
 * @param props - See {@link BattleHistoryProps}.
 * @returns A list that scrolls by itself, or a hint when there are none.
 */
export function BattleHistory({ battles }: BattleHistoryProps) {
  return (
    <section>
      <h2 id="battles" className="mb-2 text-heading font-extrabold uppercase">
        Latest battles
      </h2>
      {battles.length === 0 ? (
        <p className="font-medium text-muted">No battles yet. Choose a planet and fight!</p>
      ) : (
        // Focusable, because the keyboard could not scroll it otherwise.
        <ul
          tabIndex={0}
          aria-labelledby="battles"
          className="flex max-h-64 flex-col gap-1.5 overflow-y-auto pr-2 short:max-h-none"
        >
          {battles.map(({ id, status, heroId, opponentId, opponentLevel, startedAt }) => (
            <li key={id} className="flex items-center gap-4 bg-panel/86 px-4 py-1.5">
              <HeroPortrait heroId={opponentId} alt="" className="size-11" />
              <span className="min-w-0 flex-1 font-medium">
                {HERO_SUMMARIES[heroId].name} against {HERO_SUMMARIES[opponentId].name}, level{" "}
                {opponentLevel}
              </span>
              <span className="text-note text-muted">{formatDate(startedAt)}</span>
              <span
                className={cn(
                  "min-w-16 text-right font-extrabold uppercase",
                  status === "won" ? "text-brass-light" : "text-muted",
                )}
              >
                {status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
