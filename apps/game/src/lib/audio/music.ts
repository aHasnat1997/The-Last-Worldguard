import { download } from "@/lib/download";

import { getMixer, onMixerReady, type Mixer } from "./mixer";
import { getLoop, getMusicFile, type MusicName } from "./sound-files";

/** Seconds in which one song turns into the next. */
const FADE = 0.7;
/** How many songs stay ready. An unpacked song needs over 20 MB, so not all of them can. */
const MAX_READY = 2;

/** Music that can be heard. */
interface Playing {
  /** The recording. */
  source: AudioBufferSourceNode;
  /** Its own volume, for fading. */
  gain: GainNode;
}

const ready = new Map<MusicName, Promise<AudioBuffer>>();
let wanted: MusicName | null = null;
let playing: Playing | null = null;

/**
 * Loads and unpacks music, and remembers the last pieces.
 *
 * @param mixer - The mixer.
 * @param name - The music.
 * @returns The recording.
 */
function load({ context }: Mixer, name: MusicName): Promise<AudioBuffer> {
  const known = ready.get(name);
  const recording =
    known ??
    download(getMusicFile(name))
      .then((file) => file.arrayBuffer())
      .then((data) => context.decodeAudioData(data));
  // Put back at the end, so the one that was not used for longest is dropped.
  ready.delete(name);
  ready.set(name, recording);
  for (const old of [...ready.keys()].slice(0, -MAX_READY)) ready.delete(old);
  // After a lost connection the next try must load again.
  recording.catch(() => ready.delete(name));
  return recording;
}

/**
 * Lets the current music fade away.
 *
 * @param mixer - The mixer.
 */
function fadeOut({ context }: Mixer): void {
  if (!playing) return;
  const { source, gain } = playing;
  source.onended = null;
  gain.gain.setTargetAtTime(0, context.currentTime, FADE / 3);
  source.stop(context.currentTime + FADE * 2);
  playing = null;
}

/**
 * Starts the wanted music once it is loaded.
 *
 * @param mixer - The mixer.
 */
async function startWanted(mixer: Mixer): Promise<void> {
  const name = wanted;
  if (!name) return;
  const recording = await load(mixer, name);
  // The player may have moved on while it was loading.
  if (wanted !== name) return;
  fadeOut(mixer);

  const { context } = mixer;
  const loop = getLoop(name);
  const source = new AudioBufferSourceNode(context, { buffer: recording });
  const gain = new GainNode(context);
  source.connect(gain).connect(mixer.music);
  if (loop) {
    source.loop = true;
    source.loopStart = loop.start;
    source.loopEnd = loop.end;
  } else {
    source.onended = () => playMusic("theme");
  }
  source.start(context.currentTime, loop?.start ?? 0);
  playing = { source, gain };
}

/** Starts the wanted music. The game goes on in silence if it cannot be loaded. */
function start(): void {
  const mixer = getMixer();
  if (mixer) startWanted(mixer).catch(() => undefined);
}

onMixerReady(start);

/**
 * Plays music until other music is wanted. It starts as soon as the browser
 * allows sound. The music after a fight is followed by the theme.
 *
 * @param name - The music. Nothing changes if it is already playing.
 */
export function playMusic(name: MusicName): void {
  if (wanted === name) return;
  wanted = name;
  start();
}

/**
 * Loads music that will be needed soon, so it can start at once.
 *
 * @param name - The music.
 */
export async function prepareMusic(name: MusicName): Promise<void> {
  const mixer = getMixer();
  // Without a connection the fight is silent, but it still starts.
  if (mixer) await load(mixer, name).catch(() => undefined);
}
