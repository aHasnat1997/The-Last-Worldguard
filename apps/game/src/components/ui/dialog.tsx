import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import type { ReactNode } from "react";

import { DialogActions, type DialogAction } from "@/components/ui/dialog-actions";

/** Props for {@link Dialog}. */
export interface DialogProps {
  /** Whether the dialog is visible. */
  open: boolean;
  /** Called when the player closes it with Esc or by clicking outside. */
  onClose: () => void;
  /** The dialog's heading. */
  title: string;
  /** What the player needs to know. */
  description?: ReactNode;
  /** The choices, most important first. */
  actions: readonly DialogAction[];
  /** The position of the choice that is selected at first. */
  initialAction?: number;
}

/**
 * A modal message with buttons. Keeps focus inside while open and returns it
 * afterwards.
 *
 * @param props - See {@link DialogProps}.
 * @returns The dialog.
 * @example
 * <Dialog open={isPaused} onClose={resume} title="Paused"
 *   actions={[{ label: "Resume", onSelect: resume }]} />
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  actions,
  initialAction,
}: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={(isOpen) => isOpen || onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-40 bg-ink/80 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <DialogPrimitive.Viewport className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-6">
          <DialogPrimitive.Popup className="slant-surface w-full max-w-150 px-14 py-9 transition-[opacity,scale] [--surface:var(--color-panel)] before:border-4 before:border-blue-light data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            <DialogPrimitive.Title className="text-action font-extrabold uppercase">
              {title}
            </DialogPrimitive.Title>
            {description !== undefined && (
              <DialogPrimitive.Description
                render={<div />}
                className="mt-2 font-medium text-muted"
              >
                {description}
              </DialogPrimitive.Description>
            )}
            <DialogActions actions={actions} initialAction={initialAction} />
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
