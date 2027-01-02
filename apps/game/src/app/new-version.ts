import { selectIsFighting, useMatchStore } from "@/stores/match-store";

/** Remembers when this tab was last loaded again, so that it can never go round in circles. */
const KEY = "reloaded-at";
/** A second reload within this many milliseconds would not help either. */
const AGAIN = 60_000;

/**
 * Loads the page again when a part of the game is missing. After a new version
 * is online, an open page still asks for the parts of the old one. Never
 * during a fight, because that would lose it.
 */
export function followNewVersion(): void {
  window.addEventListener("vite:preloadError", () => {
    const isRecent = Date.now() - Number(sessionStorage.getItem(KEY)) < AGAIN;
    if (isRecent || selectIsFighting(useMatchStore.getState())) return;
    sessionStorage.setItem(KEY, String(Date.now()));
    window.location.reload();
  });
}
