import { NO_CONTROLS } from "../engine/input";
import type { Control, Controls } from "../engine/types";

/**
 * Positions on the keyboard, so other layouts work too. The attacks lie like
 * the buttons on a touch screen: punches above kicks.
 */
const KEYS: Readonly<Partial<Record<string, Control>>> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  KeyQ: "lightPunch",
  KeyW: "heavyPunch",
  KeyE: "super",
  KeyA: "lightKick",
  KeyS: "heavyKick",
  KeyD: "power",
};

/** Collects what the player holds, from the keyboard and from touch buttons. */
export interface PlayerControls {
  /**
   * Reads the controls for the next step.
   *
   * @returns What is held, including quick taps since the last step.
   */
  read: () => Controls;
  /**
   * Presses or releases a control, for buttons on the screen.
   *
   * @param control - The control.
   * @param isHeld - Whether it is held now.
   */
  set: (control: Control, isHeld: boolean) => void;
  /** Lets go of everything. */
  release: () => void;
  /** Stops listening to the keyboard. */
  destroy: () => void;
}

/**
 * Starts listening to the player.
 *
 * @param isActive - Tells whether the fight takes input, or a menu is open.
 * @returns The player's controls.
 */
export function createPlayerControls(isActive: () => boolean): PlayerControls {
  const held = new Set<string>();
  /** Taps shorter than one step would otherwise be missed. */
  const tapped = new Set<Control>();
  const press = (source: string, control: Control, isHeld: boolean) => {
    if (isHeld) {
      held.add(source);
      tapped.add(control);
    } else {
      held.delete(source);
    }
  };
  const release = () => {
    held.clear();
    tapped.clear();
  };
  const onKey = (event: KeyboardEvent) => {
    const control = KEYS[event.code];
    if (!control || event.ctrlKey || event.metaKey || event.altKey) return;
    const isDown = event.type === "keydown";
    if (isDown && !isActive()) return;
    event.preventDefault();
    if (!event.repeat) press(event.code, control, isDown);
  };

  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);
  // The browser sends no "keyup" to a window that has lost the focus.
  window.addEventListener("blur", release);

  return {
    read: () => {
      const controls: Record<Control, boolean> = { ...NO_CONTROLS };
      for (const source of held) {
        const control = KEYS[source] ?? (source as Control);
        controls[control] = true;
      }
      for (const control of tapped) controls[control] = true;
      tapped.clear();
      return controls;
    },
    set: (control, isHeld) => press(control, control, isHeld),
    release,
    destroy: () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", release);
    },
  };
}
