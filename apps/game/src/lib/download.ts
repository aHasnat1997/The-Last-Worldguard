/** Milliseconds to wait before each new try. */
const PAUSES = [400, 1200, 3000] as const;
/** A file of which nothing arrives for this many milliseconds is stuck. */
const SILENCE = 8000;
/** Assumed size of a file in bytes until the server tells it. */
const USUAL_SIZE = 1_500_000;

/** Learns how much of a file has arrived. */
export type Watch = (loaded: number, total: number) => void;

/**
 * Loads a file once.
 *
 * @param source - Its address.
 * @param watch - Called whenever a part has arrived.
 * @returns The file.
 */
async function load(source: string, watch?: Watch): Promise<Blob> {
  const stop = new AbortController();
  let timer = setTimeout(() => stop.abort(), SILENCE);
  try {
    const response = await fetch(source, { signal: stop.signal });
    if (!response.ok) throw new Error(`${source} answered ${String(response.status)}.`);
    const reader = response.body?.getReader();
    if (!reader) return await response.blob();

    const parts: BlobPart[] = [];
    let loaded = 0;
    const size = Number(response.headers.get("Content-Length"));
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      clearTimeout(timer);
      timer = setTimeout(() => stop.abort(), SILENCE);
      parts.push(part.value);
      loaded += part.value.length;
      // A packed file is larger than the size that the server tells.
      watch?.(loaded, Math.max(loaded, size || USUAL_SIZE));
    }
    watch?.(loaded, loaded);
    return new Blob(parts, { type: response.headers.get("Content-Type") ?? "" });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Loads a file, and tries again by itself when the connection fails or stands
 * still. Otherwise one lost file of many would make the player reload the page.
 * The browser keeps the file, so loading it again later is fast.
 *
 * @param source - Its address.
 * @param watch - Called whenever a part has arrived.
 * @returns The file.
 * @throws {Error} When the last try has failed too.
 */
export async function download(source: string, watch?: Watch): Promise<Blob> {
  for (const pause of PAUSES) {
    try {
      return await load(source, watch);
    } catch {
      await new Promise((resolve) => setTimeout(resolve, pause));
    }
  }
  return load(source, watch);
}

/** Adds up how far several files are. */
export interface Progress {
  /** Adds one file. Call it for all files before the first one arrives. */
  add: () => Watch;
}

/**
 * Starts to follow several files.
 *
 * @param onChange - Receives how much of everything has arrived, from 0 to 1. It never goes back.
 * @returns The progress.
 */
export function createProgress(onChange: (share: number) => void): Progress {
  const files: { loaded: number; total: number }[] = [];
  let best = 0;
  return {
    add: () => {
      const file = { loaded: 0, total: USUAL_SIZE };
      files.push(file);
      return (loaded, total) => {
        file.loaded = loaded;
        file.total = total;
        const sum = (key: "loaded" | "total") => files.reduce((all, next) => all + next[key], 0);
        const share = sum("loaded") / sum("total");
        if (share <= best) return;
        best = share;
        onChange(share);
      };
    },
  };
}
