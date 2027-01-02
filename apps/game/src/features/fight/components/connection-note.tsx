import { useEffect, useState } from "react";

import { getLatency } from "@/lib/online/connection";

/** Milliseconds between two looks at the connection. */
const LOOK_EVERY = 2000;
/** Up to so many milliseconds to the server and back, from the best to the worst. */
const LEVELS = [
  { upTo: 90, text: "Great connection", color: "bg-food" },
  { upTo: 200, text: "Good connection", color: "bg-food" },
  { upTo: 320, text: "Slow connection", color: "bg-brass" },
  { upTo: Infinity, text: "Very slow connection", color: "bg-medicine" },
] as const;

/**
 * Tells in an online fight how good the connection is, so that players know
 * why an opponent jumps sometimes.
 *
 * @returns The note under the clock.
 */
export function ConnectionNote() {
  const [latency, setLatency] = useState(getLatency);
  useEffect(() => {
    const timer = setInterval(() => setLatency(getLatency()), LOOK_EVERY);
    return () => clearInterval(timer);
  }, []);
  const { text, color } = LEVELS.find(({ upTo }) => latency <= upTo) ?? LEVELS[0];
  return (
    <p className="flex items-center justify-center gap-2 text-caption text-lift">
      <span aria-hidden className={`size-2.5 rounded-full ${color}`} />
      {text}, {Math.round(latency)} ms
    </p>
  );
}
