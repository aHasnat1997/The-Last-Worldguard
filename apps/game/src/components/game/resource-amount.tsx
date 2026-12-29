import { ResourceIcon } from "@/components/game/resource-icon";
import { formatAmount } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ResourceKind } from "@/types/resource";

/** Props for {@link ResourceAmount}. */
export interface ResourceAmountProps {
  /** The resource. */
  kind: ResourceKind;
  /** How much of it. */
  amount: number;
  /** Extra classes, such as a text size. */
  className?: string;
  /** Extra classes for the icon, such as a size. */
  iconClassName?: string;
}

/**
 * An icon with a quantity. Screen readers also hear the resource's name.
 *
 * @param props - See {@link ResourceAmountProps}.
 * @returns The amount.
 * @example
 * <ResourceAmount kind="money" amount={2450} className="text-title" />
 */
export function ResourceAmount({ kind, amount, className, iconClassName }: ResourceAmountProps) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-extrabold", className)}>
      <ResourceIcon kind={kind} className={iconClassName} />
      <span>
        {formatAmount(amount)} <span className="sr-only">{kind}</span>
      </span>
    </span>
  );
}
