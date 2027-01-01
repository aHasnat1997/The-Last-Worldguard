import { useState } from "react";

/** What {@link usePause} returns. */
export interface PauseControls {
  /** Whether the fight is running, or which menu is open. */
  step: "running" | "paused" | "moves" | "leaving";
  /** Opens the pause menu. */
  pause: () => void;
  /** Continues the fight. */
  resume: () => void;
  /** Shows the hero's moves. */
  showMoves: () => void;
  /** Asks whether the player really wants to leave. */
  askToLeave: () => void;
}

/**
 * Keeps track of the pause menu.
 *
 * @returns The current step and the ways to change it.
 * @example
 * const { step, pause } = usePause();
 */
export function usePause(): PauseControls {
  const [step, setStep] = useState<PauseControls["step"]>("running");
  return {
    step,
    pause: () => setStep("paused"),
    resume: () => setStep("running"),
    showMoves: () => setStep("moves"),
    askToLeave: () => setStep("leaving"),
  };
}
