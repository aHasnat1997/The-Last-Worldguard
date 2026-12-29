import { formatAmount } from "@/lib/format";
import { listResources } from "@/lib/resources";
import type { ResourceAmounts, ResourceBalance } from "@/types/resource";

const listFormat = new Intl.ListFormat("en-US", { type: "conjunction" });

/**
 * Works out what is missing to pay a price.
 *
 * @param cost - The price.
 * @param balance - What the player owns.
 * @returns The missing amounts; empty when the player can pay.
 */
export function getShortfall(cost: ResourceAmounts, balance: ResourceBalance): ResourceAmounts {
  return Object.fromEntries(
    listResources(cost)
      .map(([kind, amount]) => [kind, amount - balance[kind]] as const)
      .filter(([, missing]) => missing > 0),
  );
}

/**
 * Tells the player what they still need.
 *
 * @param shortfall - The result of {@link getShortfall}.
 * @returns Text such as "Need 150 more money", or undefined when nothing is missing.
 */
export function describeShortfall(shortfall: ResourceAmounts): string | undefined {
  const missing = listResources(shortfall).map(
    ([kind, amount]) => `${formatAmount(amount)} more ${kind}`,
  );
  return missing.length > 0 ? `Need ${listFormat.format(missing)}` : undefined;
}
