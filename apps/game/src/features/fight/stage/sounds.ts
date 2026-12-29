import type { FightEvent, Weight } from "../engine/types";

/** One short synthetic sound. */
interface Tone {
  /** Length in seconds. */
  length: number;
  /** Loudness from 0 to 1. */
  volume: number;
  /** Pitch at the start and the end, in hertz. Leave it out for pure noise. */
  pitch?: readonly [number, number];
  /** The wave of the pitch. */
  wave?: OscillatorType;
  /** Brightness of the noise at the start and the end, in hertz. */
  noise?: readonly [number, number];
}

const HITS: Readonly<Record<Weight, Tone>> = {
  light: { length: 0.1, volume: 0.32, pitch: [210, 90], noise: [2600, 700] },
  heavy: { length: 0.2, volume: 0.5, pitch: [170, 48], noise: [2200, 300] },
  power: { length: 0.3, volume: 0.55, pitch: [190, 40], noise: [3200, 240] },
  super: { length: 0.42, volume: 0.65, pitch: [150, 32], noise: [3800, 160] },
};
const SOUNDS = {
  swing: { length: 0.13, volume: 0.1, noise: [700, 2600] },
  guard: { length: 0.09, volume: 0.22, pitch: [520, 300], wave: "triangle", noise: [4200, 2600] },
  power: { length: 0.4, volume: 0.26, pitch: [120, 420], wave: "sawtooth", noise: [500, 3000] },
  super: { length: 0.9, volume: 0.4, pitch: [70, 640], wave: "sawtooth", noise: [300, 5200] },
  jump: { length: 0.12, volume: 0.08, noise: [400, 1300] },
  floor: { length: 0.22, volume: 0.4, pitch: [95, 38], noise: [700, 120] },
  ko: { length: 0.9, volume: 0.6, pitch: [240, 28], wave: "sawtooth", noise: [4000, 90] },
  bell: { length: 0.7, volume: 0.22, pitch: [880, 860], wave: "triangle" },
} as const satisfies Record<string, Tone>;

/** Plays the sounds of a fight. */
export interface Sounds {
  /** Plays the sound of an event, if it has one. */
  play: (event: FightEvent) => void;
  /** Turns all sound on or off. */
  setMuted: (isMuted: boolean) => void;
  /** Frees the sound card. */
  destroy: () => void;
}

/**
 * Finds the sound of an event.
 *
 * @param event - What happened.
 * @returns The sound, or null for silent events.
 */
function getTone(event: FightEvent): Tone | null {
  switch (event.type) {
    case "hit":
      return HITS[event.weight];
    case "shot":
      return SOUNDS.power;
    case "dash":
    case "leap":
    case "land":
      return SOUNDS.jump;
    case "shotEnd":
      return null;
    default:
      return SOUNDS[event.type];
  }
}

/**
 * Prepares the sounds. They are made by the browser, so nothing is downloaded.
 *
 * @returns The sound controls.
 */
export function createSounds(): Sounds {
  const audio = new AudioContext();
  const noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const samples = noise.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = Math.random() * 2 - 1;
  }
  let isMuted = false;

  const playTone = ({ length, volume, pitch, wave = "sine", noise: brightness }: Tone) => {
    const start = audio.currentTime;
    const end = start + length;
    const output = audio.createGain();
    output.gain.setValueAtTime(volume, start);
    output.gain.exponentialRampToValueAtTime(0.001, end);
    output.connect(audio.destination);
    if (pitch) {
      const tone = audio.createOscillator();
      tone.type = wave;
      tone.frequency.setValueAtTime(pitch[0], start);
      tone.frequency.exponentialRampToValueAtTime(pitch[1], end);
      tone.connect(output);
      tone.start(start);
      tone.stop(end);
    }
    if (brightness) {
      const source = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      source.buffer = noise;
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(brightness[0], start);
      filter.frequency.exponentialRampToValueAtTime(brightness[1], end);
      source.connect(filter).connect(output);
      source.start(start, Math.random() / 2);
      source.stop(end);
    }
  };

  return {
    play: (event) => {
      const tone = getTone(event);
      if (!tone || isMuted) return;
      if (audio.state === "running") playTone(tone);
      // Browsers allow sound only after the player has used the page. Sounds
      // from before that are dropped, or they would all play at once later.
      else audio.resume().catch(() => undefined);
    },
    setMuted: (value) => {
      isMuted = value;
    },
    destroy: () => {
      void audio.close();
    },
  };
}
