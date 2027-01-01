import type { ResourceBalance } from "@/types/resource";

const MOCK_BALANCE: ResourceBalance = { food: 320, medicine: 60, money: 2450, coins: 86 };

/**
 * Loads what the player owns in the demo. With a server, the balance comes
 * along with every answer about the player.
 *
 * @returns The player's balance.
 */
export function fetchBalance(): Promise<ResourceBalance> {
  return Promise.resolve(MOCK_BALANCE);
}
