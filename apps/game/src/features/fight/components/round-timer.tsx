/** Props for {@link RoundTimer}. */
export interface RoundTimerProps {
  /** Seconds left in the round. */
  secondsLeft: number;
  /** The round's number. */
  round: number;
  /** The planet the round is fought on. */
  ground: string;
}

/**
 * The countdown between the two fighters, with the round and place under it.
 *
 * @param props - See {@link RoundTimerProps}.
 * @returns The timer.
 */
export function RoundTimer({ secondsLeft, round, ground }: RoundTimerProps) {
  return (
    <div className="-mt-1.5 text-center">
      <p role="timer" aria-label={`${secondsLeft} seconds left`}>
        <span className="block lettering text-outline text-timer">{secondsLeft}</span>
      </p>
      <p className="relative left-1/2 mt-2 w-max -translate-x-1/2 bg-ink/65 px-2 text-note font-extrabold whitespace-nowrap uppercase text-lift">
        Round {round}, {ground}
      </p>
    </div>
  );
}
