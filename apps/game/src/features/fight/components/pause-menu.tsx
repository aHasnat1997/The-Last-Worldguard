import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { selectIsMuted, useSoundStore } from "@/stores/sound-store";
import type { HeroId } from "@/types/hero";

import type { PauseControls } from "../hooks/use-pause";
import { MoveList } from "./move-list";

/** Props for {@link PauseMenu}. */
export interface PauseMenuProps {
  /** The result of `usePause`. */
  controls: PauseControls;
  /** The player's hero, for the list of moves. */
  heroId: HeroId;
  /** Whether the opponent is a person. The fight then goes on behind the menu. */
  isOnline: boolean;
  /** Called when the player gives up. */
  onLeave: () => void;
}

/**
 * The pause menu, the list of moves, and the question before leaving a fight.
 *
 * @param props - See {@link PauseMenuProps}.
 * @returns The dialogs.
 */
export function PauseMenu({ controls, heroId, isOnline, onLeave }: PauseMenuProps) {
  const { step, pause, resume, showMoves, askToLeave } = controls;
  const isMuted = useSoundStore(selectIsMuted);
  const toggleMute = useSoundStore((state) => state.toggleMute);

  return (
    <>
      <Dialog
        open={step === "paused"}
        onClose={resume}
        title={isOnline ? "Menu" : "Paused"}
        description={isOnline ? "The fight goes on while this is open." : undefined}
        actions={[
          { label: "Resume", onSelect: resume },
          { label: "Moves", onSelect: showMoves },
          { label: isMuted ? "Turn sound on" : "Turn sound off", onSelect: toggleMute },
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
        description={
          isOnline
            ? "Your opponent wins this fight."
            : "Leaving counts as a loss. Your opponent takes both stakes."
        }
        confirmLabel="Leave and lose"
        onConfirm={onLeave}
        onCancel={pause}
      />
    </>
  );
}
