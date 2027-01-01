import { describeShortfall, getShortfall } from "@/lib/affordability";
import { usePlayerStore } from "@/stores/player-store";
import type { ResourceAmounts } from "@/types/resource";

/**
 * Tells what the player still needs to pay a price. Updates when the balance does.
 *
 * @param cost - The price.
 * @returns Text such as "Need 150 more money", or undefined when affordable.
 * @example
 * <SlantedButton disabledReason={useShortfall({ money: 350 })}>Upgrade</SlantedButton>
 */
export function useShortfall(cost: ResourceAmounts): string | undefined {
  return usePlayerStore((state) => describeShortfall(getShortfall(cost, state.balance)));
}
