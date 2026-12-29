import type { ResourceBalance } from "@/types/resource";

const MOCK_BALANCE: ResourceBalance = { food: 320, medicine: 60, money: 2450, coins: 86 };

/**
 * Loads what the player owns. Mock data for now; an API call can replace the
 * body without changing any caller.
 *
 * @returns The player's balance.
 */
export function fetchBalance(): Promise<ResourceBalance> {
  return Promise.resolve(MOCK_BALANCE);
}
