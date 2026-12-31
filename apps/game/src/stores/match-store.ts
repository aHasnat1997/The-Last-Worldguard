import { create } from "zustand";

import { addResources } from "@/lib/resources";
import { usePlayerStore } from "@/stores/player-store";
import type { Challenge, Outcome } from "@/types/match";

/** The fight the player accepted last. */
export interface MatchState {
  /** The accepted challenge, or null before the first fight. */
  challenge: Challenge | null;
  /** How it ended, or null while it is still going on. */
  outcome: Outcome | null;
  /** Starts a fight. The caller has already taken the player's stake. */
  start: (challenge: Challenge) => void;
  /** Ends the fight. A win pays out both stakes; a loss pays nothing. */
  finish: (outcome: Outcome) => void;
}

/** Shares the current fight between the battle, fight and result screens. */
export const useMatchStore = create<MatchState>()((set, get) => ({
  challenge: null,
  outcome: null,
  start: (challenge) => set({ challenge, outcome: null }),
  finish: (outcome) => {
    const { challenge, outcome: previous } = get();
    // A fight ends once; a second call must not pay out again.
    if (!challenge || previous) return;
    if (outcome === "won") {
      usePlayerStore
        .getState()
        .earn(addResources(challenge.player.stake, challenge.opponent.stake));
    }
    set({ outcome });
  },
}));

/**
 * Tells whether a fight has started and is not decided yet.
 *
 * @param state - The state of the match.
 * @returns True while the player has a stake in a running fight.
 * @example
 * const isFighting = useMatchStore(selectIsFighting);
 */
export function selectIsFighting({ challenge, outcome }: MatchState): boolean {
  return challenge !== null && outcome === null;
}
