import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

import { useMatchStore } from "@/stores/match-store";

import type { Control } from "../engine/types";
import type { Stage, StartStage } from "../stage/create-stage";
import type { FightStatus } from "../types";

/** Settings for {@link useStage}. */
export interface UseStageOptions {
  /** Starts the loaded fight. */
  start: StartStage;
  /** Whether a menu is open. */
  isPaused: boolean;
  /** Whether the sound is off. */
  isMuted: boolean;
}

/** What {@link useStage} returns. */
export interface StageView {
  /** Put this on the element that the picture fills. */
  parentRef: RefObject<HTMLDivElement | null>;
  /** What the interface shows, or null before the first step. */
  status: FightStatus | null;
  /** Presses or releases a control, for buttons on the screen. */
  press: (control: Control, isHeld: boolean) => void;
}

/**
 * Runs the fight inside an element for as long as the component is shown.
 *
 * @param options - See {@link UseStageOptions}.
 * @returns The element to fill and the state to show.
 * @example
 * const { parentRef, status } = useStage({ start, isPaused: false, isMuted: false });
 * return <div ref={parentRef}>{status?.message}</div>;
 */
export function useStage({ start, isPaused, isMuted }: UseStageOptions): StageView {
  const finish = useMatchStore((state) => state.finish);
  const parentRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const [status, setStatus] = useState<FightStatus | null>(null);

  useEffect(() => {
    if (!parentRef.current) return;
    const stage = start({ parent: parentRef.current, onStatus: setStatus, onFinish: finish });
    stageRef.current = stage;
    return () => {
      stage.destroy();
      stageRef.current = null;
    };
  }, [start, finish]);

  // After the effect above, so a new stage also learns these.
  useEffect(() => stageRef.current?.setPaused(isPaused), [start, isPaused]);
  useEffect(() => stageRef.current?.setMuted(isMuted), [start, isMuted]);

  const press = useCallback(
    (control: Control, isHeld: boolean) => stageRef.current?.press(control, isHeld),
    [],
  );
  return { parentRef, status, press };
}
