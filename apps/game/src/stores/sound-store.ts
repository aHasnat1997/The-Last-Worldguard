import { create } from "zustand";
import { persist } from "zustand/middleware";

const STORAGE_KEY = "sound";
/** Where earlier versions kept the switch of the pause menu. */
const OLD_KEY = "fight-sound";
/** How loud everything is until the player changes it. */
const VOLUMES = { music: 0.75, effects: 0.9 } as const;

/** What is saved about the sound. */
export interface SoundChoices {
  /** Whether music plays. */
  isMusicOn: boolean;
  /** Whether hits, powers and buttons make a sound. */
  areEffectsOn: boolean;
  /** Loudness of the music, from 0 to 1. */
  musicVolume: number;
  /** Loudness of hits, powers and buttons, from 0 to 1. */
  effectsVolume: number;
}

/** The player's sound settings and the ways to change them. */
export interface SoundState extends SoundChoices {
  /** Switches all sound off, or on if all of it is off. */
  toggleMute: () => void;
  /** Switches only the music off or on. */
  toggleMusic: () => void;
  /** Switches everything except the music off or on. */
  toggleEffects: () => void;
  /** Changes the loudness of the music, and switches it on. */
  setMusicVolume: (volume: number) => void;
  /** Changes the loudness of everything else, and switches it on. */
  setEffectsVolume: (volume: number) => void;
}

/**
 * Checks a saved loudness, because the player can change what is saved.
 *
 * @param saved - The value from the browser.
 * @param fallback - Used if it makes no sense.
 * @returns A number from 0 to 1.
 */
function readVolume(saved: unknown, fallback: number): number {
  return typeof saved === "number" && saved >= 0 && saved <= 1 ? saved : fallback;
}

/**
 * Checks a saved switch. Earlier versions had one for everything, `isMuted`.
 *
 * @param saved - The value from the browser.
 * @param isMuted - The old switch.
 * @param fallback - Used if neither makes sense.
 * @returns Whether it is on.
 */
function readSwitch(saved: unknown, isMuted: unknown, fallback: boolean): boolean {
  if (typeof saved === "boolean") return saved;
  return typeof isMuted === "boolean" ? !isMuted : fallback;
}

/**
 * Tells whether the game makes no sound at all.
 *
 * @param state - The sound settings.
 * @returns True if both the music and the effects are off.
 * @example
 * const isMuted = useSoundStore(selectIsMuted);
 */
export function selectIsMuted({ isMusicOn, areEffectsOn }: SoundChoices): boolean {
  return !isMusicOn && !areEffectsOn;
}

/** Shares the sound settings between the menus, the pause menu and the mixer. */
export const useSoundStore = create<SoundState>()(
  persist(
    (set, get) => ({
      isMusicOn: localStorage.getItem(OLD_KEY) !== "off",
      areEffectsOn: localStorage.getItem(OLD_KEY) !== "off",
      musicVolume: VOLUMES.music,
      effectsVolume: VOLUMES.effects,
      toggleMute: () => {
        const isMuted = selectIsMuted(get());
        if (get().isMusicOn !== isMuted) get().toggleMusic();
        if (get().areEffectsOn !== isMuted) get().toggleEffects();
      },
      // Switching on something with no volume would seem broken, so it gets one.
      toggleMusic: () => {
        const { isMusicOn, musicVolume } = get();
        set({ isMusicOn: !isMusicOn, musicVolume: musicVolume || VOLUMES.music });
      },
      toggleEffects: () => {
        const { areEffectsOn, effectsVolume } = get();
        set({ areEffectsOn: !areEffectsOn, effectsVolume: effectsVolume || VOLUMES.effects });
      },
      setMusicVolume: (musicVolume) => set({ musicVolume, isMusicOn: musicVolume > 0 }),
      setEffectsVolume: (effectsVolume) => set({ effectsVolume, areEffectsOn: effectsVolume > 0 }),
    }),
    {
      name: STORAGE_KEY,
      partialize: ({
        isMusicOn,
        areEffectsOn,
        musicVolume,
        effectsVolume,
      }): SoundChoices => ({
        isMusicOn,
        areEffectsOn,
        musicVolume,
        effectsVolume,
      }),
      merge: (saved, current) => {
        const choices = (saved ?? {}) as Partial<Record<keyof SoundChoices | "isMuted", unknown>>;
        return {
          ...current,
          isMusicOn: readSwitch(choices.isMusicOn, choices.isMuted, current.isMusicOn),
          areEffectsOn: readSwitch(choices.areEffectsOn, choices.isMuted, current.areEffectsOn),
          musicVolume: readVolume(choices.musicVolume, current.musicVolume),
          effectsVolume: readVolume(choices.effectsVolume, current.effectsVolume),
        };
      },
    },
  ),
);
