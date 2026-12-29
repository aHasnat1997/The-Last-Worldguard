import { cn } from "@/lib/utils";
import type { Side } from "@/types/hero";

/** Props for {@link RoundPips}. */
export interface RoundPipsProps {
  /** How many rounds this fighter has won. */
  won: number;
  /** How many rounds there are. */
  total: number;
  /** The fighter's side. Pips fill from the portrait towards the middle. */
  side?: Side;
}

/**
 * Small markers that count the rounds a fighter has won.
 *
 * @param props - See {@link RoundPipsProps}.
 * @returns The markers, read out as one sentence.
 * @example
 * <RoundPips won={1} total={2} />
 */
export function RoundPips({ won, total, side = "left" }: RoundPipsProps) {
  return (
    <div
      role="img"
      aria-label={`Rounds won: ${won} of ${total}`}
      className={cn("flex gap-1.5", side === "right" && "flex-row-reverse")}
    >
      {Array.from({ length: total }, (_, round) => (
        <span
          key={round}
          className={cn(
            "h-5 w-7.5 -skew-x-24 border-3 border-ink",
            round < won ? "bg-sun" : "bg-panel",
          )}
        />
      ))}
    </div>
  );
}
