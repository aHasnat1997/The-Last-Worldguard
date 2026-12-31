import { playEffect, prepareEffects } from "@/lib/audio/effects";
import { onMixerReady } from "@/lib/audio/mixer";

const CONTROLS = 'a, button, [role="tab"]';
/** Buttons inside make their own sounds. */
const SILENT = "[data-silent]";
/** Milliseconds after an arrow key or the mouse in which a new focus is the player's doing. */
const SELECT_TIME = 100;

/**
 * Finds the control that an event belongs to.
 *
 * @param event - The event.
 * @returns The control, or null if it makes no sound.
 */
function findControl({ target }: Event): Element | null {
  const control = target instanceof Element ? target.closest(CONTROLS) : null;
  return control?.closest(SILENT) ? null : control;
}

/**
 * Gives every button, link and tab of the game a sound. One place listens to
 * all of them, so no screen has to think of it.
 *
 * @returns A function that stops it.
 */
export function playInterfaceSounds(): () => void {
  let movedAt = -Infinity;
  const forget = onMixerReady(() => {
    void prepareEffects(["menu-move", "menu-accept", "menu-back", "menu-denied"]);
  });
  const stop = new AbortController();
  // First, because menus use up the keys they react to.
  const options = { capture: true, signal: stop.signal };

  window.addEventListener(
    "keydown",
    (event) => {
      if (event.key.startsWith("Arrow")) movedAt = event.timeStamp;
      if (event.key === "Escape" && !event.repeat) playEffect("menu-back");
    },
    options,
  );
  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "mouse") movedAt = event.timeStamp;
    },
    options,
  );
  window.addEventListener(
    "focusin",
    (event) => {
      const isChosen = event.timeStamp - movedAt < SELECT_TIME;
      if (isChosen && findControl(event)) playEffect("menu-move");
    },
    options,
  );
  window.addEventListener(
    "click",
    (event) => {
      const control = findControl(event);
      if (!control) return;
      const isDisabled = control.matches('[aria-disabled="true"], :disabled');
      playEffect(isDisabled ? "menu-denied" : "menu-accept");
    },
    options,
  );
  return () => {
    stop.abort();
    forget();
  };
}
