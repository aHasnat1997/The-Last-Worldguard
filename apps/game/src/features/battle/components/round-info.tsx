import type { Battleground } from "@/types/match";

/** Props for {@link RoundInfo}. */
export interface RoundInfoProps {
  /** The place of each round, in order. */
  grounds: readonly Battleground[];
}

/**
 * Tells where each round takes place and what the winner gets.
 *
 * @param props - See {@link RoundInfoProps}.
 * @returns The text.
 */
export function RoundInfo({ grounds }: RoundInfoProps) {
  return (
    <div className="pt-3.5 text-center font-medium">
      <ol>
        {grounds.map(({ planet }, index) => (
          // The player may give their planet the name of the challenger's.
          <li key={index}>
            Round {index + 1}: {planet} ground
          </li>
        ))}
      </ol>
      <p className="mt-1.5 font-extrabold text-brass">Winner takes both stakes</p>
    </div>
  );
}
