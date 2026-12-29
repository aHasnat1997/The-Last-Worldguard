import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import type { HeroId } from "@/types/hero";

import type { PauseControls } from "../hooks/use-pause";
import type { SoundSetting } from "../hooks/use-sound";
import { MoveList } from "./move-list";

/** Props for {@link PauseMenu}. */
export interface PauseMenuProps {
  /** The result of `usePause`. */
  controls: PauseControls;
  /** The result of `useSound`. */
  sound: SoundSetting;
  /** The player's hero, for the list of moves. */
  heroId: HeroId;
  /** Called when the player gives up. */
  onLeave: () => void;
}

/**
 * The pause menu, the list of moves, and the question before leaving a fight.
 *
 * @param props - See {@link PauseMenuProps}.
 * @returns The dialogs.
 */
export function PauseMenu({ controls, sound, heroId, onLeave }: PauseMenuProps) {
  const { step, pause, resume, showMoves, askToLeave } = controls;

  return (
    <>
      <Dialog
        open={step === "paused"}
        onClose={resume}
        title="Paused"
        actions={[
          { label: "Resume", onSelect: resume },
          { label: "Moves", onSelect: showMoves },
          { label: sound.isMuted ? "Turn sound on" : "Turn sound off", onSelect: sound.toggle },
          { label: "Leave fight", onSelect: askToLeave },
        ]}
      />
      <Dialog
        open={step === "moves"}
        onClose={pause}
        title="Moves"
        description={<MoveList heroId={heroId} />}
        actions={[{ label: "Back", onSelect: pause }]}
      />
      <ConfirmDialog
        open={step === "leaving"}
        title="Leave the fight?"
        description="Leaving counts as a loss. Your opponent takes both stakes."
        confirmLabel="Leave and lose"
        onConfirm={onLeave}
        onCancel={pause}
      />
    </>
  );
}
