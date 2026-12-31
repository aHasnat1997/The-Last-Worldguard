import { useEffect } from "react";
import { useLocation } from "react-router";

import { enableSound } from "@/lib/audio/mixer";
import { playMusic } from "@/lib/audio/music";
import { useMatchStore } from "@/stores/match-store";

import { playInterfaceSounds } from "./interface-sounds";
import { pickMusic } from "./pick-music";

/**
 * Plays the music of the current page and the sounds of its buttons. During a
 * fight, the fight itself chooses the music.
 *
 * @returns Nothing to see.
 */
export function GameSound() {
  const { pathname } = useLocation();
  const challenge = useMatchStore((state) => state.challenge);
  const outcome = useMatchStore((state) => state.outcome);
  const music = pickMusic(pathname, { challenge, outcome });

  useEffect(() => {
    // The sounds listen first, so the mixer finds them waiting when it starts.
    const stopSounds = playInterfaceSounds();
    const stopWaiting = enableSound();
    return () => {
      stopSounds();
      stopWaiting();
    };
  }, []);
  useEffect(() => {
    if (music) playMusic(music);
  }, [music]);

  return null;
}
