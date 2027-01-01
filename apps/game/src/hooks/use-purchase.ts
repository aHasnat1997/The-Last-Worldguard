import { useState } from "react";

import { usePlayerStore } from "@/stores/player-store";
import type { ResourceAmounts } from "@/types/resource";

/** Something the player can pay for. */
export interface Offer {
  /** The question to ask, such as "Upgrade farm?". */
  title: string;
  /** Names the action on the confirm button. */
  confirmLabel: string;
  /** The price. */
  cost: ResourceAmounts;
  /** What else the player should know, such as what they risk. */
  note?: string;
  /** Delivers what was bought. Nothing is paid if it fails. */
  deliver: () => Promise<void>;
}

/** What {@link usePurchase} returns. */
export interface Purchase {
  /** The offer being confirmed. Kept after closing, so the dialog can fade out. */
  offer: Offer | null;
  /** Whether the player is being asked. */
  isOpen: boolean;
  /** Whether the last attempt failed. */
  hasFailed: boolean;
  /** Asks the player to confirm an offer. */
  request: (offer: Offer) => void;
  /** Accepts the current offer. */
  confirm: () => Promise<void>;
  /** Rejects the current offer. */
  cancel: () => void;
}

type Status = "closed" | "asking" | "busy" | "failed";

/**
 * Runs the steps of spending resources: ask, deliver, then pay. With a server,
 * delivering and paying are one step there.
 *
 * @returns State and actions, ready for `PurchaseDialog`.
 * @example
 * const purchase = usePurchase();
 * <SlantedButton onClick={() => purchase.request(offer)}>Upgrade</SlantedButton>
 * <PurchaseDialog purchase={purchase} />
 */
export function usePurchase(): Purchase {
  const spend = usePlayerStore((state) => state.spend);
  const [offer, setOffer] = useState<Offer | null>(null);
  const [status, setStatus] = useState<Status>("closed");

  return {
    offer,
    isOpen: status !== "closed",
    hasFailed: status === "failed",
    request: (next) => {
      setOffer(next);
      setStatus("asking");
    },
    confirm: async () => {
      if (!offer || status === "busy") return;
      setStatus("busy");
      try {
        await offer.deliver();
        spend(offer.cost);
        setStatus("closed");
      } catch {
        setStatus("failed");
      }
    },
    cancel: () => {
      if (status !== "busy") setStatus("closed");
    },
  };
}
