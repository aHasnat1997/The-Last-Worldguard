import { download } from "@/lib/download";

import { getMixer, type Mixer } from "./mixer";
import { EFFECT_LEVELS, getEffectFiles, type EffectName } from "./sound-files";

/** Loudness below which the start of a file counts as silence. */
const SILENCE = 0.004;
/** How much the pitch differs each time, so that a combo does not sound like a machine. */
const PITCH_SPREAD = 0.05;

/** One recording that is ready to be played. */
interface Recording {
  /** The sound. */
  buffer: AudioBuffer;
  /** Seconds of silence at its start, which some browsers add to MP3s. A hit must not be late. */
  offset: number;
}

/** How to play a sound this time. */
export interface EffectOptions {
  /** Makes it quieter, from 0 to 1. */
  volume?: number;
  /** Where it comes from: -1 is left and 1 is right. */
  pan?: number;
  /** Below 1 it is deeper and slower, above 1 higher and faster. */
  rate?: number;
}

const recordings = new Map<EffectName, Recording[]>();
const loading = new Map<EffectName, Promise<void>>();
const lastPlayed = new Map<EffectName, Recording>();

/**
 * Finds where a recording really starts.
 *
 * @param buffer - The recording.
 * @returns The time in seconds.
 */
function findStart(buffer: AudioBuffer): number {
  const first = buffer.getChannelData(0).findIndex((sample) => Math.abs(sample) > SILENCE);
  return Math.max(0, first) / buffer.sampleRate;
}

/**
 * Loads all recordings of one sound.
 *
 * @param mixer - The mixer.
 * @param name - The sound.
 */
async function loadEffect({ context }: Mixer, name: EffectName): Promise<void> {
  const loaded = await Promise.all(
    getEffectFiles(name).map(async (file) => {
      const recording = await download(file);
      const buffer = await context.decodeAudioData(await recording.arrayBuffer());
      return { buffer, offset: findStart(buffer) };
    }),
  );
  recordings.set(name, loaded);
}

/**
 * Loads sounds, so that they can be played without waiting. What cannot be
 * loaded stays silent.
 *
 * @param names - The sounds.
 */
export async function prepareEffects(names: readonly EffectName[]): Promise<void> {
  const mixer = getMixer();
  if (!mixer) return;
  await Promise.all(
    names.map((name) => {
      const request =
        loading.get(name) ?? loadEffect(mixer, name).catch(() => void loading.delete(name));
      loading.set(name, request);
      return request;
    }),
  );
}

/**
 * Plays a short sound, each time with another recording and a slightly
 * different pitch.
 *
 * @param name - The sound. Nothing happens if it is not loaded.
 * @param options - See {@link EffectOptions}.
 */
export function playEffect(
  name: EffectName,
  { volume = 1, pan = 0, rate = 1 }: EffectOptions = {},
): void {
  const mixer = getMixer();
  const variants = recordings.get(name);
  // Sounds from before the browser allows them would all play at once later.
  if (!mixer || !variants || mixer.context.state !== "running") return;

  const fresh = variants.filter((variant) => variant !== lastPlayed.get(name));
  const choices = fresh.length > 0 ? fresh : variants;
  const recording = choices[Math.floor(Math.random() * choices.length)];
  if (!recording) return;
  lastPlayed.set(name, recording);

  const { context } = mixer;
  const source = new AudioBufferSourceNode(context, {
    buffer: recording.buffer,
    playbackRate: rate * (1 + (Math.random() - 0.5) * PITCH_SPREAD),
  });
  source
    .connect(new GainNode(context, { gain: EFFECT_LEVELS[name] * volume }))
    .connect(new StereoPannerNode(context, { pan }))
    .connect(mixer.effects);
  source.start(0, recording.offset);
}
