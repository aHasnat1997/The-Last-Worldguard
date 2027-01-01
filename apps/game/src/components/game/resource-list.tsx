import { ResourceAmount } from "@/components/game/resource-amount";
import { listResources } from "@/lib/resources";
import { cn } from "@/lib/utils";
import type { ResourceAmounts } from "@/types/resource";

/** Props for {@link ResourceList}. */
export interface ResourceListProps {
  /** The amounts to show. Resources at zero are left out. */
  amounts: ResourceAmounts;
  /** Extra classes for the row, such as a gap or text size. */
  className?: string;
  /** Extra classes for each icon. */
  iconClassName?: string;
}

/**
 * Shows a price, stake or balance as a row of icons with quantities.
 *
 * @param props - See {@link ResourceListProps}.
 * @returns The row.
 * @example
 * <ResourceList amounts={{ food: 120, money: 500 }} className="gap-6" />
 */
export function ResourceList({ amounts, className, iconClassName }: ResourceListProps) {
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-3", className)}>
      {listResources(amounts).map(([kind, amount]) => (
        <ResourceAmount key={kind} kind={kind} amount={amount} iconClassName={iconClassName} />
      ))}
    </span>
  );
}
