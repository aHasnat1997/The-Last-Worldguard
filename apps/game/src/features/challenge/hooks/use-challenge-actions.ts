import { useNavigate } from "react-router";

import { usePurchase, type Purchase } from "@/hooks/use-purchase";
import { useMatchStore } from "@/stores/match-store";
import type { Challenge } from "@/types/match";

import { declineChallenge } from "../data/challenge-api";

/** What {@link useChallengeActions} returns. */
export interface ChallengeActions {
  /** The stake being confirmed. */
  purchase: Purchase;
  /** Asks to put in the stake and fight. */
  accept: () => void;
  /** Turns the challenge down and returns to the planet. */
  decline: () => Promise<void>;
}

/**
 * The player's answers to a challenge.
 *
 * @param challenge - The challenge to answer.
 * @returns The answers and the stake to confirm.
 * @example
 * const { accept, decline } = useChallengeActions(challenge);
 */
export function useChallengeActions(challenge: Challenge): ChallengeActions {
  const navigate = useNavigate();
  const purchase = usePurchase();
  const start = useMatchStore((state) => state.start);

  return {
    purchase,
    accept: () =>
      purchase.request({
        title: "Accept the fight?",
        confirmLabel: "Stake and fight",
        cost: challenge.player.stake,
        note: "The winner takes both stakes. If you lose or leave, your stake is gone.",
        deliver: () => {
          start(challenge);
          return Promise.resolve();
        },
      }),
    decline: async () => {
      await declineChallenge();
      await navigate("/planet");
    },
  };
}
