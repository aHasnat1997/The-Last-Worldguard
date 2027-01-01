import { getToken, renewToken, SOCKET_URL } from "@/lib/api/client";

import type { ClientMessage, ServerMessage } from "./messages";

/** Milliseconds before connecting again. Longer each time, so a server that restarts is not flooded. */
const RETRY = { first: 1000, longest: 15_000 } as const;
const PING_EVERY = 4000;
/** A server that does not greet within this many milliseconds is not the right one, or stuck. */
const GREETING_TIME = 5000;
/** How many measurements count for the latency. */
const SAMPLES = 5;
/** Assumed until the first measurement, in milliseconds. */
const USUAL_LATENCY = 60;

/** Who wants to know about the connection. */
export interface ConnectionListener {
  /** Called with every message about players and fights. */
  onMessage: (message: ServerMessage) => void;
  /** Called when the connection starts to work, and when it is lost. */
  onChange: (isConnected: boolean) => void;
}

let socket: WebSocket | null = null;
let stop: (() => void) | null = null;
let latencies: number[] = [];

/**
 * Sends a message, or nothing at all without a connection: everything that is
 * sent here is only worth something right now.
 *
 * @param message - The message.
 */
export function sendOnline(message: ClientMessage): void {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
}

/**
 * Tells how long a message takes to the server and back.
 *
 * @returns The middle of the latest measurements, in milliseconds.
 */
export function getLatency(): number {
  const sorted = latencies.toSorted((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? USUAL_LATENCY;
}

/**
 * Stays connected with the server until told otherwise.
 *
 * @param listener - Who wants to know.
 * @returns A function that ends it.
 */
export function connect({ onMessage, onChange }: ConnectionListener): () => void {
  stop?.();
  let isWanted = true;
  let wait: number = RETRY.first;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let nextPing: ReturnType<typeof setTimeout> | undefined;
  let pingedAt = 0;
  latencies = [];

  const ping = () => {
    pingedAt = performance.now();
    sendOnline({ type: "ping" });
  };
  const open = () => {
    const token = getToken();
    if (!isWanted || SOCKET_URL === undefined || token === null) return;
    const current = new WebSocket(SOCKET_URL);
    const greeting = setTimeout(() => current.close(), GREETING_TIME);
    let isWelcome = false;
    let needsToken = false;
    socket = current;
    current.addEventListener("open", () => sendOnline({ type: "hello", token }));
    current.addEventListener("message", ({ data }) => {
      const message = JSON.parse(String(data)) as ServerMessage;
      if (message.type === "pong") {
        latencies = [...latencies, performance.now() - pingedAt].slice(-SAMPLES);
        nextPing = setTimeout(ping, PING_EVERY);
      } else if (message.type === "denied") {
        needsToken = true;
      } else if (message.type === "welcome") {
        isWelcome = true;
        clearTimeout(greeting);
        wait = RETRY.first;
        onChange(true);
        ping();
      } else {
        onMessage(message);
      }
    });
    current.addEventListener("close", () => {
      clearTimeout(nextPing);
      clearTimeout(greeting);
      if (socket === current) socket = null;
      if (!isWanted) return;
      if (isWelcome) onChange(false);
      // Not even tried again at once with a new token: a clock that is wrong would do that forever.
      const next = () => {
        const renewed = needsToken ? renewToken().catch(() => undefined) : Promise.resolve();
        void renewed.then(open);
      };
      retry = setTimeout(next, wait);
      wait = Math.min(RETRY.longest, wait * 2);
    });
  };
  open();

  stop = () => {
    isWanted = false;
    clearTimeout(retry);
    clearTimeout(nextPing);
    socket?.close();
    socket = null;
    stop = null;
    onChange(false);
  };
  return stop;
}
