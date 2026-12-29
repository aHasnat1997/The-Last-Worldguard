import type { ReactNode } from "react";

import { Dialog } from "@/components/ui/dialog";

/** Props for {@link ConfirmDialog}. */
export interface ConfirmDialogProps {
  /** Whether the question is visible. */
  open: boolean;
  /** The question. */
  title: string;
  /** What will happen, including anything the player pays or risks. */
  description: ReactNode;
  /** Names the action, such as "Spend 300 money". Avoid a plain "OK". */
  confirmLabel: string;
  /** Called when the player agrees. Close the dialog here. */
  onConfirm: () => void;
  /** Called when the player cancels, presses Esc or clicks outside. */
  onCancel: () => void;
}

/**
 * Asks before something that costs resources or cannot be undone. Cancel is
 * selected at first, so holding Enter never confirms by accident.
 *
 * @param props - See {@link ConfirmDialogProps}.
 * @returns The dialog.
 * @example
 * <ConfirmDialog open={isAsking} title="Upgrade farm?" description="This costs 350 money."
 *   confirmLabel="Upgrade" onConfirm={upgrade} onCancel={close} />
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      description={description}
      actions={[
        { label: confirmLabel, onSelect: onConfirm },
        { label: "Cancel", onSelect: onCancel },
      ]}
      initialAction={1}
    />
  );
}
