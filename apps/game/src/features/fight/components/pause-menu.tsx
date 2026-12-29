import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import type { Outcome } from "@/types/match";

import type { PauseControls } from "../hooks/use-pause";

/** Props for {@link PauseMenu}. */
export interface PauseMenuProps {
  /** The result of `usePause`. */
  controls: PauseControls;
  /** Called when the fight ends. */
  onFinish: (outcome: Outcome) => void;
}

/**
 * The pause menu, and the question before leaving a fight.
 *
 * @param props - See {@link PauseMenuProps}.
 * @returns Both dialogs.
 */
export function PauseMenu({ controls, onFinish }: PauseMenuProps) {
  const { step, pause, resume, askToLeave } = controls;

  return (
    <>
      <Dialog
        open={step === "paused"}
        onClose={resume}
        title="Paused"
        description="The two finish buttons are only here until fighting works."
        actions={[
          { label: "Resume", onSelect: resume },
          { label: "Leave fight", onSelect: askToLeave },
          { label: "Finish: win", onSelect: () => onFinish("won") },
          { label: "Finish: lose", onSelect: () => onFinish("lost") },
        ]}
      />
      <ConfirmDialog
        open={step === "leaving"}
        title="Leave the fight?"
        description="Leaving counts as a loss. Your opponent takes both stakes."
        confirmLabel="Leave and lose"
        onConfirm={() => onFinish("lost")}
        onCancel={pause}
      />
    </>
  );
}
