import { Button } from "@/components/ui/button";

const CHOICES = [7, 30, 90] as const;

/** Periods that can be chosen, in days. */
export type Days = (typeof CHOICES)[number];

/** Props for {@link DaysSelect}. */
export interface DaysSelectProps {
  /** The chosen period. */
  value: Days;
  /** Chooses another one. */
  onChange: (days: Days) => void;
}

/**
 * Chooses how many days the charts show.
 *
 * @param props - See {@link DaysSelectProps}.
 * @returns The buttons.
 */
export function DaysSelect({ value, onChange }: DaysSelectProps) {
  return (
    <div role="group" aria-label="Period" className="flex rounded-lg border bg-card p-0.5">
      {CHOICES.map((days) => (
        <Button
          key={days}
          size="sm"
          variant={days === value ? "secondary" : "ghost"}
          aria-pressed={days === value}
          onClick={() => onChange(days)}
        >
          {days} days
        </Button>
      ))}
    </div>
  );
}
