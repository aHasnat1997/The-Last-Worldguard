import { ResourceIcon } from "@/components/game/resource-icon";
import { formatAmount } from "@/lib/format";
import { addResources, listResources } from "@/lib/resources";
import type { Challenge, Outcome } from "@/types/match";

/** Props for {@link StakeTable}. */
export interface StakeTableProps {
  /** The fight whose stakes are shown. */
  challenge: Challenge;
  /** How it ended. */
  outcome: Outcome;
}

/**
 * Lists what the player won or lost, one resource per line.
 *
 * @param props - See {@link StakeTableProps}.
 * @returns The list.
 */
export function StakeTable({ challenge, outcome }: StakeTableProps) {
  const { player, opponent } = challenge;
  const hasWon = outcome === "won";
  const amounts = hasWon ? addResources(player.stake, opponent.stake) : player.stake;

  return (
    <section>
      <h2 className="mb-2 text-heading font-extrabold text-sun uppercase">
        {hasWon ? "You take both stakes" : "You lose your stake"}
      </h2>
      <dl>
        {listResources(amounts).map(([kind, amount]) => (
          <div
            key={kind}
            className="flex min-h-15 items-center gap-4.5 border-t-2 border-blue-light short:min-h-9"
          >
            <ResourceIcon kind={kind} className="size-10" />
            <dt className="flex-1 text-title font-light uppercase">{kind}</dt>
            <dd className="text-name font-extrabold short:text-action">
              {hasWon ? "" : "−"}
              {formatAmount(amount)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-1.5 text-note font-medium text-muted">
        {hasWon ? "This includes the stake you put in." : "The rest of your planet is safe."}
      </p>
    </section>
  );
}
