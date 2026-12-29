import { cva, type VariantProps } from "class-variance-authority";

import { formatAmount } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Side } from "@/types/hero";

const statFill = cva("absolute inset-y-0 block transition-[width] duration-250", {
  variants: {
    tone: {
      brass: "border-brass-light bg-brass",
      frost: "border-frost-glow bg-frostbite",
      danger: "border-white bg-medicine",
      food: "border-white bg-food",
      medicine: "border-white bg-medicine",
      money: "border-white bg-money",
    },
    size: { sm: "", md: "", lg: "border-t-5" },
    side: { left: "left-0", right: "right-0" },
  },
});

const statTrack = cva("relative block overflow-hidden border-panel bg-panel", {
  variants: {
    size: { sm: "h-3.5 border-2", md: "h-4.5 border-2", lg: "h-6.5 border-4" },
    side: { left: "-skew-x-24", right: "skew-x-24" },
  },
});

/** Props for {@link StatBar}. */
export interface StatBarProps {
  /** Names the bar for screen readers, such as "Food". */
  label: string;
  /** The current amount. Values outside 0 to `max` are clamped. */
  value: number;
  /** The amount at which the bar is full. */
  max?: number;
  /** Replaces the spoken "64 of 100", such as "Running low". */
  valueText?: string;
  /** The amount before the last hit. The difference shows as a red section. */
  previousValue?: number;
  /** The fill color. */
  tone?: NonNullable<VariantProps<typeof statFill>["tone"]>;
  /** The bar's thickness. */
  size?: NonNullable<VariantProps<typeof statTrack>["size"]>;
  /** The edge the fill starts from. The slant mirrors with it. */
  side?: Side;
  /** Extra classes for layout. */
  className?: string;
}

/**
 * Converts an amount to the share of the bar it fills.
 *
 * @param value - The amount.
 * @param max - The amount of a full bar.
 * @returns A percentage from 0 to 100.
 */
function toPercent(value: number, max: number): number {
  return max > 0 ? (Math.min(Math.max(value, 0), max) / max) * 100 : 0;
}

/**
 * A slanted bar for health, needs, power and progress.
 *
 * Color is never its only signal: show the value or a status word next to it.
 *
 * @param props - See {@link StatBarProps}.
 * @returns The bar, exposed to screen readers as a meter.
 * @example
 * <StatBar label="Health" value={64} tone="brass" />
 */
export function StatBar({
  label,
  value,
  max = 100,
  valueText,
  previousValue = value,
  tone = "brass",
  size = "md",
  side = "left",
  className,
}: StatBarProps) {
  const current = Math.min(Math.max(value, 0), max);

  return (
    <span
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={current}
      aria-valuetext={valueText ?? `${formatAmount(current)} of ${formatAmount(max)}`}
      className={cn(statTrack({ size, side }), className)}
    >
      {previousValue > value && (
        <span
          className={statFill({ tone: "danger", side })}
          style={{ width: `${toPercent(previousValue, max)}%` }}
        />
      )}
      <span
        className={statFill({ tone, size, side })}
        style={{ width: `${toPercent(value, max)}%` }}
      />
    </span>
  );
}
