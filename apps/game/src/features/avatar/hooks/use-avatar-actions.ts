import { usePurchase, type Purchase } from "@/hooks/use-purchase";
import type { HeroId } from "@/types/hero";

import { upgradePower } from "../data/avatar-api";
import type { Avatar, Power } from "../types";

/** What {@link useAvatarActions} returns. */
export interface AvatarActions {
  /** The purchase being confirmed. */
  purchase: Purchase;
  /** Asks to upgrade a power. */
  upgrade: (power: Power) => void;
}

/**
 * Lets the player spend resources on the avatar, after confirming.
 *
 * @param heroId - The hero the player fights with.
 * @param onChange - Receives the avatar after each change.
 * @returns The actions and the purchase to confirm.
 * @example
 * const { purchase, upgrade } = useAvatarActions(heroId, setAvatar);
 */
export function useAvatarActions(
  heroId: HeroId,
  onChange: (avatar: Avatar) => void,
): AvatarActions {
  const purchase = usePurchase();

  return {
    purchase,
    upgrade: (power) =>
      purchase.request({
        title: `Upgrade ${power.name} to level ${power.level + 1}?`,
        confirmLabel: "Upgrade",
        cost: power.cost,
        deliver: async () => onChange(await upgradePower(heroId, power.id)),
      }),
  };
}
