import { create } from "zustand";
import { persist } from "zustand/middleware";

import { getShortfall } from "@/lib/affordability";
import { hasServer } from "@/lib/api/client";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import type { PlanetLookId } from "@/lib/data/planet-looks";
import { fetchBalance } from "@/lib/data/player";
import { cleanPlanetName } from "@/lib/planet-name";
import { listResources } from "@/lib/resources";
import type { HeroId } from "@/types/hero";
import type { ResourceAmounts, ResourceBalance } from "@/types/resource";

import { DEFAULT_CHOICES, pickChoices, readChoices, type PlayerChoices } from "./player-choices";

/** The name under which the browser keeps the player's choices. */
const STORAGE_KEY = "worldguard-player";

/** The player data that several screens share. */
export interface PlayerState extends PlayerChoices {
  /** Changes the hero the player fights with. */
  chooseHero: (heroId: HeroId) => void;
  /** Renames the planet. Pass null, or an empty name, for the name the hero gave it. */
  renamePlanet: (name: string | null) => void;
  /** Changes the scenery of the player's battleground. */
  chooseGround: (ground: string) => void;
  /** Changes what the planet looks like from space. */
  choosePlanetLook: (planetLook: PlanetLookId) => void;
  /** What the player owns. All zero until {@link PlayerState.loadBalance} finishes. */
  balance: ResourceBalance;
  /** Loads the balance from the data layer. */
  loadBalance: () => Promise<ResourceBalance>;
  /**
   * Pays a price. Returns false and changes nothing when the player cannot afford it.
   * With a server it only returns true: the server has already taken the price.
   */
  spend: (cost: ResourceAmounts) => boolean;
  /** Adds resources, such as the stakes of a won fight. With a server, the server does it. */
  earn: (amounts: ResourceAmounts) => void;
}

/**
 * Shared player state. Always pass a selector for the one value you need, so
 * a component only renders again when that value changes. The choices are kept
 * in the browser. The balance is not, because it comes from the data layer.
 */
export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_CHOICES,
      chooseHero: (heroId) => set({ heroId }),
      renamePlanet: (name) => set({ planetName: cleanPlanetName(name ?? "") || null }),
      chooseGround: (ground) => set({ ground }),
      choosePlanetLook: (planetLook) => set({ planetLook }),
      balance: { food: 0, medicine: 0, money: 0, coins: 0 },
      loadBalance: async () => {
        const balance = await fetchBalance();
        set({ balance });
        return balance;
      },
      spend: (cost) => {
        if (hasServer) return true;
        const { balance } = get();
        if (listResources(getShortfall(cost, balance)).length > 0) return false;

        const next = { ...balance };
        for (const [kind, amount] of listResources(cost)) next[kind] -= amount;
        set({ balance: next });
        return true;
      },
      earn: (amounts) => {
        if (hasServer) return;
        const next = { ...get().balance };
        for (const [kind, amount] of listResources(amounts)) next[kind] += amount;
        set({ balance: next });
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state): PlayerChoices => pickChoices(state),
      merge: (saved, current) => ({ ...current, ...readChoices(saved) }),
    },
  ),
);

/**
 * Tells what the player's planet is called.
 *
 * @param state - The player's state.
 * @returns The player's own name for it, or else the one that belongs to their hero.
 * @example
 * const planetName = usePlayerStore(selectPlanetName);
 */
export function selectPlanetName({ planetName, heroId }: PlayerState): string {
  return planetName ?? HERO_SUMMARIES[heroId].planet;
}

/**
 * Tells which scenery the player's battleground has.
 *
 * @param state - The player's state.
 * @returns The planet it is taken from. The hero's own until the player picks one.
 * @example
 * const ground = usePlayerStore(selectGround);
 */
export function selectGround({ ground, heroId }: PlayerState): string {
  return ground ?? HERO_SUMMARIES[heroId].planet;
}

/**
 * Tells what the player's planet looks like from space.
 *
 * @param state - The player's state.
 * @returns The look. The one of the hero's own planet until the player picks one.
 * @example
 * const look = usePlayerStore(selectPlanetLook);
 */
export function selectPlanetLook({ planetLook, heroId }: PlayerState): PlanetLookId {
  return planetLook ?? HERO_SUMMARIES[heroId].planet;
}
