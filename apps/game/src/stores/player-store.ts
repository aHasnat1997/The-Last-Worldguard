import { create } from "zustand";

import { getShortfall } from "@/lib/affordability";
import { fetchBalance } from "@/lib/data/player";
import { listResources } from "@/lib/resources";
import type { HeroId } from "@/types/hero";
import type { ResourceAmounts, ResourceBalance } from "@/types/resource";

/** The player data that several screens share. */
export interface PlayerState {
  /** The hero the player fights with. */
  heroId: HeroId;
  /** Changes the hero the player fights with. */
  chooseHero: (heroId: HeroId) => void;
  /** What the player owns. All zero until {@link PlayerState.loadBalance} finishes. */
  balance: ResourceBalance;
  /** Loads the balance from the data layer. */
  loadBalance: () => Promise<ResourceBalance>;
  /** Pays a price. Returns false and changes nothing when the player cannot afford it. */
  spend: (cost: ResourceAmounts) => boolean;
  /** Adds resources, such as the stakes of a won fight. */
  earn: (amounts: ResourceAmounts) => void;
}

/**
 * Shared player state. Always pass a selector for the one value you need, so
 * a component only renders again when that value changes.
 */
export const usePlayerStore = create<PlayerState>()((set, get) => ({
  heroId: "ronjoy",
  chooseHero: (heroId) => set({ heroId }),
  balance: { food: 0, medicine: 0, money: 0, coins: 0 },
  loadBalance: async () => {
    const balance = await fetchBalance();
    set({ balance });
    return balance;
  },
  spend: (cost) => {
    const { balance } = get();
    if (listResources(getShortfall(cost, balance)).length > 0) return false;

    const next = { ...balance };
    for (const [kind, amount] of listResources(cost)) next[kind] -= amount;
    set({ balance: next });
    return true;
  },
  earn: (amounts) => {
    const next = { ...get().balance };
    for (const [kind, amount] of listResources(amounts)) next[kind] += amount;
    set({ balance: next });
  },
}));
