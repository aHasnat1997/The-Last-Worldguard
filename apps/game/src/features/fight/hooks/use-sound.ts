import { useState } from "react";

const STORAGE_KEY = "fight-sound";
const OFF = "off";

/** What {@link useSound} returns. */
export interface SoundSetting {
  /** Whether the sound is off. */
  isMuted: boolean;
  /** Switches the sound on or off. */
  toggle: () => void;
}

/**
 * Remembers on this device whether the player wants sound.
 *
 * @returns The setting and the way to change it.
 * @example
 * const { isMuted, toggle } = useSound();
 */
export function useSound(): SoundSetting {
  const [isMuted, setIsMuted] = useState(() => localStorage.getItem(STORAGE_KEY) === OFF);
  return {
    isMuted,
    toggle: () => {
      localStorage.setItem(STORAGE_KEY, isMuted ? "on" : OFF);
      setIsMuted(!isMuted);
    },
  };
}
