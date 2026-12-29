/** Props for {@link HitCounter}. */
export interface HitCounterProps {
  /** Hits in a row. */
  hits: number;
}

/**
 * Celebrates several hits in a row. Shows nothing for a single hit.
 *
 * @param props - See {@link HitCounterProps}.
 * @returns The counter, or null.
 */
export function HitCounter({ hits }: HitCounterProps) {
  if (hits < 2) return null;
  return (
    <p className="mt-12 ml-5 pointer-coarse:order-2 w-fit origin-left -rotate-5 text-outline font-extrabold whitespace-nowrap text-brass short:mt-1 short:scale-65">
      <span className="text-hits">{hits}</span> <span className="text-timer">hits</span>
    </p>
  );
}
