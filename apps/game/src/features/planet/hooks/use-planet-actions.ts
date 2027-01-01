import { usePurchase, type Purchase } from "@/hooks/use-purchase";

import { improvePlanet } from "../data/planet-api";
import type { Need, Planet, Upgrade } from "../types";

/** What {@link usePlanetActions} returns. */
export interface PlanetActions {
  /** The purchase being confirmed. */
  purchase: Purchase;
  /** Asks to help with a need. */
  meetNeed: (need: Need) => void;
  /** Asks to upgrade a building. */
  buyUpgrade: (upgrade: Upgrade) => void;
}

/**
 * Lets the player spend resources on the planet, after confirming.
 *
 * @param onChange - Receives the planet after each change.
 * @returns The actions and the purchase to confirm.
 * @example
 * const { purchase, buyUpgrade } = usePlanetActions(setPlanet);
 */
export function usePlanetActions(onChange: (planet: Planet) => void): PlanetActions {
  const purchase = usePurchase();
  const ask = (target: Need | Upgrade, title: string, confirmLabel: string) =>
    purchase.request({
      title,
      confirmLabel,
      cost: target.cost,
      deliver: async () => onChange(await improvePlanet(target.id)),
    });

  return {
    purchase,
    meetNeed: (need) => ask(need, `${need.actionLabel}?`, need.actionLabel),
    buyUpgrade: (upgrade) =>
      ask(upgrade, `Upgrade ${upgrade.name} to level ${upgrade.level + 1}?`, "Upgrade"),
  };
}
