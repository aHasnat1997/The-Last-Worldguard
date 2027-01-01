import type { ResourceAmounts, ResourceKind } from "@/types/resource";

/** Every resource, in the order the interface lists them. */
export const RESOURCE_KINDS: readonly ResourceKind[] = ["food", "medicine", "money", "coins"];

/** A resource together with its quantity. */
export type ResourceEntry = readonly [kind: ResourceKind, amount: number];

/**
 * Adds amounts together, such as both stakes of a fight.
 *
 * @param all - The amounts to add.
 * @returns The total of each resource that is present.
 */
export function addResources(...all: ResourceAmounts[]): ResourceAmounts {
  return Object.fromEntries(
    RESOURCE_KINDS.map(
      (kind) => [kind, all.reduce((total, amounts) => total + (amounts[kind] ?? 0), 0)] as const,
    ).filter(([, total]) => total !== 0),
  );
}

/**
 * Lists the resources that are part of an amount, in display order.
 *
 * @param amounts - The price or stake to list.
 * @returns One entry per resource with a quantity above zero.
 */
export function listResources(amounts: ResourceAmounts): ResourceEntry[] {
  return RESOURCE_KINDS.map((kind): ResourceEntry => [kind, amounts[kind] ?? 0]).filter(
    ([, amount]) => amount > 0,
  );
}
