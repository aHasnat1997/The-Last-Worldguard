import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { NeedId } from "@/lib/api/player";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import type { PlanetLookId } from "@/lib/data/planet-looks";
import { cleanPlanetName } from "@/lib/planet-name";
import type { HeroId } from "@/types/hero";
import type { ResourceBalance } from "@/types/resource";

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
  /** What the player owns. All zero until the server has answered. */
  balance: ResourceBalance;
  /** What the people have too little of for another fight. */
  lowNeeds: readonly NeedId[];
}

/**
 * Shared player state. Always pass a selector for the one value you need, so
 * a component only renders again when that value changes. The choices are kept
 * in the browser. Everything else comes from the server, see `server-player.ts`.
 */
export const usePlayerStore = create<PlayerState>()(
  persist(
    (set) => ({
      ...DEFAULT_CHOICES,
      chooseHero: (heroId) => set({ heroId }),
      renamePlanet: (name) => set({ planetName: cleanPlanetName(name ?? "") || null }),
      chooseGround: (ground) => set({ ground }),
      choosePlanetLook: (planetLook) => set({ planetLook }),
      balance: { food: 0, medicine: 0, money: 0, coins: 0 },
      lowNeeds: [],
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

/**
 * Tells why the player cannot fight, in a battle or online. The server decides
 * it; this only explains it before the player tries.
 *
 * @param state - The player's state.
 * @returns One sentence, or undefined when they can fight.
 * @example
 * const fightBlock = usePlayerStore(selectFightBlock);
 */
export function selectFightBlock({ lowNeeds }: PlayerState): string | undefined {
  const isHungry = lowNeeds.includes("food");
  const isIll = lowNeeds.includes("health");
  if (isHungry && isIll) return "Your people need food and care first";
  if (isHungry) return "Your people need food first";
  return isIll ? "Your people need care first" : undefined;
}
