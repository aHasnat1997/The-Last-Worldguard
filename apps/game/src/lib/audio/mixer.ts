import { useSoundStore, type SoundChoices } from "@/stores/sound-store";

/** Seconds in which the loudness changes, so that it does not click. */
const GLIDE = 0.05;
/** The highest pitch people hear, which means that nothing is filtered. */
const OPEN = 20000;
/** What is left of the music while a menu is open over a fight. */
const CALM = { pitch: 700, volume: 0.55 } as const;
/** Things the player does after which a browser allows sound. */
const ACTIONS = ["pointerdown", "pointerup", "keydown"] as const;

/** The sound card and the ways into it. */
export interface Mixer {
  /** The browser's sound engine. */
  context: AudioContext;
  /** Connect music here. */
  music: AudioNode;
  /** Connect short sounds here. */
  effects: AudioNode;
}

/** The parts that change while the game runs. */
interface Channels extends Mixer {
  /** Makes the music dull. */
  filter: BiquadFilterNode;
  /** Makes room for a loud moment. */
  duck: GainNode;
  /** The player's choice for the music. */
  musicVolume: GainNode;
  /** The player's choice for short sounds. */
  effectsVolume: GainNode;
}

let channels: Channels | null = null;
const listeners = new Set<(mixer: Mixer) => void>();

/**
 * Changes a value smoothly.
 *
 * @param parameter - What to change.
 * @param value - The new value.
 * @param seconds - How long it takes to get most of the way.
 */
function glide(parameter: AudioParam, value: number, seconds = GLIDE): void {
  if (channels) parameter.setTargetAtTime(value, channels.context.currentTime, seconds);
}

/**
 * Applies the player's settings.
 *
 * @param choices - The settings.
 */
function applyVolumes({
  isMusicOn,
  areEffectsOn,
  musicVolume,
  effectsVolume,
}: SoundChoices): void {
  if (!channels) return;
  // Squared, because half of the slider should also sound like half.
  glide(channels.musicVolume.gain, isMusicOn ? musicVolume ** 2 : 0);
  glide(channels.effectsVolume.gain, areEffectsOn ? effectsVolume ** 2 : 0);
}

/**
 * Builds the mixer: music and short sounds have their own volume, and a
 * limiter keeps many sounds at once from distorting.
 *
 * @returns The mixer.
 */
function createChannels(): Channels {
  const context = new AudioContext({ latencyHint: "interactive" });
  const limiter = new DynamicsCompressorNode(context, {
    threshold: -9,
    knee: 6,
    ratio: 12,
    attack: 0.002,
    release: 0.18,
  });
  limiter.connect(context.destination);
  const filter = new BiquadFilterNode(context, { type: "lowpass", frequency: OPEN });
  const duck = new GainNode(context);
  const musicVolume = new GainNode(context, { gain: 0 });
  const effectsVolume = new GainNode(context, { gain: 0 });
  filter.connect(duck).connect(musicVolume).connect(limiter);
  effectsVolume.connect(limiter);
  return { context, music: filter, effects: effectsVolume, filter, duck, musicVolume, effectsVolume };
}

/**
 * Gets the mixer.
 *
 * @returns The mixer, or null before the player has done anything.
 */
export function getMixer(): Mixer | null {
  return channels;
}

/**
 * Calls a function when sound becomes possible.
 *
 * @param listener - Receives the mixer, at once if there is one.
 * @returns A function that forgets the listener.
 */
export function onMixerReady(listener: (mixer: Mixer) => void): () => void {
  if (channels) listener(channels);
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Wakes the sound up, or builds the mixer the first time. Must run inside something the player does. */
function wake(): void {
  if (channels) {
    if (channels.context.state !== "running" && !document.hidden) {
      channels.context.resume().catch(() => undefined);
    }
    return;
  }
  // Old browsers and tests have no sound. The game works without it.
  if (typeof AudioContext === "undefined") return;
  channels = createChannels();
  applyVolumes(useSoundStore.getState());
  useSoundStore.subscribe(applyVolumes);
  for (const listener of listeners) listener(channels);
}

/** Silences the game in a hidden tab, and continues where it stopped. */
function followVisibility(): void {
  if (!channels) return;
  const change = document.hidden ? channels.context.suspend() : channels.context.resume();
  change.catch(() => undefined);
}

/**
 * Turns the sound on with the player's first click or key, because browsers
 * do not allow it earlier.
 *
 * @returns A function that stops waiting.
 */
export function enableSound(): () => void {
  // On the window and first, because menus use up the keys they react to.
  for (const action of ACTIONS) window.addEventListener(action, wake, { capture: true });
  document.addEventListener("visibilitychange", followVisibility);
  return () => {
    for (const action of ACTIONS) window.removeEventListener(action, wake, { capture: true });
    document.removeEventListener("visibilitychange", followVisibility);
  };
}

/**
 * Makes the music quiet and dull, as if it came from the next room.
 *
 * @param isCalm - Whether to do so, or to bring it back.
 */
export function calmMusic(isCalm: boolean): void {
  if (!channels) return;
  channels.duck.gain.cancelScheduledValues(channels.context.currentTime);
  glide(channels.filter.frequency, isCalm ? CALM.pitch : OPEN);
  glide(channels.duck.gain, isCalm ? CALM.volume : 1);
}

/**
 * Makes the music quieter for a moment, so that a loud sound feels louder.
 *
 * @param volume - What is left of the music, from 0 to 1.
 * @param seconds - How long it stays quiet before it comes back.
 */
export function duckMusic(volume: number, seconds: number): void {
  if (!channels) return;
  const { gain } = channels.duck;
  gain.cancelScheduledValues(channels.context.currentTime);
  glide(gain, volume, 0.03);
  gain.setTargetAtTime(1, channels.context.currentTime + seconds, 0.35);
}
