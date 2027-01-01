import { ResourceList } from "@/components/game/resource-list";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { Purchase } from "@/hooks/use-purchase";
import { listResources } from "@/lib/resources";

/** Props for {@link PurchaseDialog}. */
export interface PurchaseDialogProps {
  /** The result of `usePurchase`. */
  purchase: Purchase;
}

/**
 * Asks the player to confirm spending resources and shows the price.
 *
 * @param props - See {@link PurchaseDialogProps}.
 * @returns The dialog.
 * @example
 * <PurchaseDialog purchase={purchase} />
 */
export function PurchaseDialog({ purchase }: PurchaseDialogProps) {
  const { offer, isOpen, hasFailed, confirm, cancel } = purchase;

  return (
    <ConfirmDialog
      open={isOpen}
      title={offer?.title ?? ""}
      description={
        <>
          <span className="flex flex-wrap items-center gap-3">
            {offer && listResources(offer.cost).length === 0 ? (
              "You have nothing left to give, so this is free."
            ) : (
              <>
                This costs <ResourceList amounts={offer?.cost ?? {}} className="text-white" />
              </>
            )}
          </span>
          {offer?.note !== undefined && <p className="mt-1">{offer.note}</p>}
          {hasFailed && (
            <p role="alert" className="mt-2 text-brass-light">
              That did not work, and nothing was spent. Try again.
            </p>
          )}
        </>
      }
      confirmLabel={offer?.confirmLabel ?? ""}
      onConfirm={() => void confirm()}
      onCancel={cancel}
    />
  );
}
