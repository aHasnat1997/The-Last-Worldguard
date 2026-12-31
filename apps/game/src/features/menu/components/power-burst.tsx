import { useState } from "react";

import { GATHER_SECONDS } from "../living/power-up";

/** Everything waits until the hero has gathered their power. */
const WAIT = { animationDelay: `${GATHER_SECONDS}s` } as const;

/** Degrees between two shards. With this angle they spread evenly without a visible order. */
const GOLDEN_ANGLE = 137.5;
/** Shards come in a few sizes and speeds: length in rem, thickness in rem, and seconds. */
const SHARD_KINDS = [
  { width: "7rem", height: "0.9rem", animationDuration: "0.9s" },
  { width: "3rem", height: "1.5rem", animationDuration: "1.3s" },
  { width: "9rem", height: "0.4rem", animationDuration: "0.7s" },
] as const;
const SHARDS = Array.from({ length: 30 }, (_, index) => ({
  angle: index * GOLDEN_ANGLE,
  kind: SHARD_KINDS[index % SHARD_KINDS.length],
}));

/** Props for {@link PowerBurst}. */
export interface PowerBurstProps {
  /** Where the power comes from, as shares of the parent. */
  center: Readonly<{ x: number; y: number }>;
}

/**
 * Rays, a shock wave and flying shards behind a hero who bursts with power.
 * They are shapes and not pictures, so they are sharp on every screen.
 *
 * @param props - See {@link PowerBurstProps}.
 * @returns The burst, or nothing after it is over.
 */
export function PowerBurst({ center }: PowerBurstProps) {
  const [isOver, setIsOver] = useState(false);
  if (isOver) return null;

  return (
    <div
      aria-hidden
      className="absolute"
      style={{ left: `${center.x * 100}%`, top: `${center.y * 100}%` }}
    >
      <div
        className="absolute -inset-[75svh] animate-power-rays bg-[repeating-conic-gradient(from_4deg,var(--color-accent-glow)_0deg_3deg,transparent_7deg_13deg,var(--color-white)_16deg_17deg,transparent_21deg_30deg)] mask-radial-from-25% mask-radial-to-70%"
        style={WAIT}
        onAnimationEnd={() => setIsOver(true)}
      />
      <div
        className="absolute -inset-[45svh] animate-power-rays bg-radial from-white from-10% via-accent-glow via-35% to-transparent to-70%"
        style={WAIT}
      />
      <div
        className="absolute -inset-[80svh] animate-power-ring rounded-full border-[1rem] border-accent-glow blur-[0.125rem]"
        style={WAIT}
      />
      {SHARDS.map(({ angle, kind }) => (
        <div key={angle} className="absolute" style={{ rotate: `${angle}deg` }}>
          <div
            className="animate-power-shard bg-accent-glow [clip-path:polygon(0_50%,70%_0,100%_50%,70%_100%)]"
            style={{ ...kind, ...WAIT }}
          />
        </div>
      ))}
    </div>
  );
}
