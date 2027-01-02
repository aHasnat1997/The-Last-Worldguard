import { useEffect, useState } from "react";

import type { HeroId } from "@/types/hero";

import { ATTACKS, getPowerInstructions, TECHNIQUES } from "../data/instructions";

/** Milliseconds to read a tip before the next one. */
const READING_TIME = 5000;

/** Props for {@link FightTip}. */
export interface FightTipProps {
  /** The player's hero, whose own powers are among the tips. */
  heroId: HeroId;
}

/**
 * Explains one move after another, so that waiting for a fight is useful.
 *
 * @param props - See {@link FightTipProps}.
 * @returns The tip.
 */
export function FightTip({ heroId }: FightTipProps) {
  // The hero's own powers first: they are what players most often do not know.
  const tips = [...getPowerInstructions(heroId), ...TECHNIQUES, ...ATTACKS];
  const [count, setCount] = useState(() => Math.floor(Math.random() * tips.length));
  useEffect(() => {
    const timer = setInterval(() => setCount((before) => before + 1), READING_TIME);
    return () => clearInterval(timer);
  }, []);
  const tip = tips[count % tips.length];
  if (!tip) return null;

  return (
    <p className="text-center text-note font-medium text-lift">
      How to do <span className="font-extrabold text-brass uppercase">{tip.name}</span>:{" "}
      <span className="pointer-coarse:hidden">{tip.keys}</span>
      <span className="hidden pointer-coarse:inline">{tip.touch}</span>
    </p>
  );
}
