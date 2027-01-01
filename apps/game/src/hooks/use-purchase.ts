import { useState } from "react";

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
  /** Has the server deliver it and take the price. Nothing is paid if it fails. */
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
 * Runs the steps of spending resources: ask, then deliver. The server takes the
 * price in the same step, so that nobody can get one without the other.
 *
 * @returns State and actions, ready for `PurchaseDialog`.
 * @example
 * const purchase = usePurchase();
 * <SlantedButton onClick={() => purchase.request(offer)}>Upgrade</SlantedButton>
 * <PurchaseDialog purchase={purchase} />
 */
export function usePurchase(): Purchase {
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
