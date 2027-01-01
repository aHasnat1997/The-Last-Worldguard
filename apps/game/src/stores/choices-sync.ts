import { hasServer, send } from "@/lib/api/client";

import { pickChoices, type PlayerChoices } from "./player-choices";
import { usePlayerStore } from "./player-store";

/** What the server has. Null while nobody is signed in: then nothing is sent. */
let saved: PlayerChoices | null = null;
let sending: Promise<void> | null = null;

/**
 * Tells whether two sets of choices are equal.
 *
 * @param a - The first.
 * @param b - The second.
 * @returns True when nothing differs.
 */
function isSame(a: PlayerChoices, b: PlayerChoices): boolean {
  return JSON.stringify(pickChoices(a)) === JSON.stringify(pickChoices(b));
}

/** Sends the choices, and again when the player has picked something else in the meantime. */
async function sendLatest(): Promise<void> {
  const choices = pickChoices(usePlayerStore.getState());
  const before = saved;
  if (!before || isSame(before, choices)) return;
  await send("PATCH", "/api/player", choices);
  // Somebody else may be signed in by now, or nobody.
  if (saved === before) saved = choices;
  await sendLatest();
}

/**
 * Makes sure that the server has the player's choices. They count on this
 * device at once, so the interface never waits for this.
 *
 * @returns Settles when they are saved. Rejects when that did not work; the
 *   next change or the return of the connection tries again.
 */
export function saveChoices(): Promise<void> {
  sending ??= sendLatest().finally(() => {
    sending = null;
  });
  return sending;
}

/**
 * Starts sending every change of the choices to the server.
 *
 * @param choices - What the server has now, or null to stop.
 */
export function trackChoices(choices: PlayerChoices | null): void {
  saved = choices;
  saveInBackground();
}

/** Saves without anybody waiting for it. */
function saveInBackground(): void {
  saveChoices().catch(() => undefined);
}

if (hasServer) {
  usePlayerStore.subscribe((state, previous) => {
    if (!isSame(state, previous)) saveInBackground();
  });
  window.addEventListener("online", saveInBackground);
}
