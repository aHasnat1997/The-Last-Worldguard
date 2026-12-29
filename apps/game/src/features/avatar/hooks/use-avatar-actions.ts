import { usePurchase, type Purchase } from "@/hooks/use-purchase";

import { healAvatar, upgradePower } from "../data/avatar-api";
import type { Avatar, Power } from "../types";

/** What {@link useAvatarActions} returns. */
export interface AvatarActions {
  /** The purchase being confirmed. */
  purchase: Purchase;
  /** Asks to heal every wound. */
  heal: () => void;
  /** Asks to upgrade a power. */
  upgrade: (power: Power) => void;
}

/**
 * Lets the player spend resources on the avatar, after confirming.
 *
 * @param avatar - The avatar as it is now.
 * @param onChange - Receives the avatar after each change.
 * @returns The actions and the purchase to confirm.
 * @example
 * const { purchase, heal } = useAvatarActions(avatar, setAvatar);
 */
export function useAvatarActions(
  avatar: Avatar,
  onChange: (avatar: Avatar) => void,
): AvatarActions {
  const purchase = usePurchase();

  return {
    purchase,
    heal: () =>
      purchase.request({
        title: "Heal all wounds?",
        confirmLabel: "Heal",
        cost: avatar.healCost,
        deliver: async () => onChange(await healAvatar()),
      }),
    upgrade: (power) =>
      purchase.request({
        title: `Upgrade ${power.name} to level ${power.level + 1}?`,
        confirmLabel: "Upgrade",
        cost: power.cost,
        deliver: async () => onChange(await upgradePower(power.id)),
      }),
  };
}
