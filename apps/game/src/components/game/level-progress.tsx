import { StatBar } from "@/components/ui/stat-bar";
import { formatAmount } from "@/lib/format";
import type { Progress } from "@/types/progress";

/** Props for {@link LevelProgress}. */
export interface LevelProgressProps {
  /** The progress to show. */
  progress: Progress;
}

/**
 * The avatar's level and how far the next one is.
 *
 * @param props - See {@link LevelProgressProps}.
 * @returns The level with its bar.
 * @example
 * <LevelProgress progress={{ level: 3, experience: 120, goal: 600 }} />
 */
export function LevelProgress({ progress }: LevelProgressProps) {
  const { level, experience, goal } = progress;

  return (
    <section>
      <p className="mb-2 flex justify-between text-heading">
        <span className="font-extrabold uppercase">Avatar level {level}</span>
        <span className="font-medium">
          {formatAmount(experience)} / {formatAmount(goal)}
        </span>
      </p>
      <StatBar label="Experience" value={experience} max={goal} />
    </section>
  );
}
