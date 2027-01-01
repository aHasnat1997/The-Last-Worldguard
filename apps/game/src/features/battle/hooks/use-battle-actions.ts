import { usePurchase, type Purchase } from "@/hooks/use-purchase";
import { useMatchStore } from "@/stores/match-store";
import type { Challenge } from "@/types/match";

import { acceptBattle } from "../data/battle-api";

/** What {@link useBattleActions} returns. */
export interface BattleActions {
  /** The stake being confirmed. */
  purchase: Purchase;
  /** Asks to put in the stake and fight. */
  fight: () => void;
}

/**
 * Starts a battle after the player has confirmed their stake.
 *
 * @param battle - The battle to fight.
 * @returns The action and the stake to confirm.
 * @example
 * const { purchase, fight } = useBattleActions(battle);
 */
export function useBattleActions(battle: Challenge): BattleActions {
  const purchase = usePurchase();
  const start = useMatchStore((state) => state.start);

  return {
    purchase,
    fight: () =>
      purchase.request({
        title: `Fight ${battle.opponent.planet}?`,
        confirmLabel: "Stake and fight",
        cost: battle.player.stake,
        note: "The winner takes both stakes. If you lose or leave, your stake is gone. Every match also makes your people hungry and tired.",
        deliver: async () => start(await acceptBattle(battle)),
      }),
  };
}
