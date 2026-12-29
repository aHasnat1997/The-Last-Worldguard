/** Props for {@link RoundInfo}. */
export interface RoundInfoProps {
  /** The planet each round is fought on, in order. */
  grounds: readonly string[];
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
        {grounds.map((ground, index) => (
          <li key={ground}>
            Round {index + 1}: {ground} ground
          </li>
        ))}
      </ol>
      <p className="mt-1.5 font-extrabold text-brass">Winner takes both stakes</p>
    </div>
  );
}
