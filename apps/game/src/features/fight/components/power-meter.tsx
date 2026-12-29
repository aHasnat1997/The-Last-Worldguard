import { StatBar } from "@/components/ui/stat-bar";
import { cn } from "@/lib/utils";
import type { Side } from "@/types/hero";

const FULL = 100;

/** Props for {@link PowerMeter}. */
export interface PowerMeterProps {
  /** The fighter's name, for screen readers. */
  name: string;
  /** Power for the super move, from 0 to 100. */
  power: number;
  /** The side of the screen. */
  side: Side;
}

/**
 * Shows how close a fighter is to their super move. A full meter changes its
 * text as well as its color.
 *
 * @param props - See {@link PowerMeterProps}.
 * @returns The meter.
 */
export function PowerMeter({ name, power, side }: PowerMeterProps) {
  const isReady = power >= FULL;

  return (
    <div className={cn("w-full max-w-82.5", side === "right" && "justify-self-end text-right")}>
      <p
        className={cn("text-note font-extrabold uppercase text-lift", isReady && "text-brass")}
      >
        {isReady ? "Super ready" : "Power"}
      </p>
      <StatBar
        label={`${name}'s power`}
        value={power}
        tone={isReady ? "brass" : "danger"}
        side={side}
        className="h-5.5 border-3"
      />
    </div>
  );
}
