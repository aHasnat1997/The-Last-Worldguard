import { DRAWN_HEROES } from "@The-Last-Worldguard/characters";
import { useEffect, useRef, useState } from "react";

import { HeroImage } from "@/components/game/hero-image";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { wantsLessMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { HeroId } from "@/types/hero";

import { animateFigure } from "../living/animate-figure";
import { MARGIN } from "../living/figure-shader";
import { GATHER_SECONDS } from "../living/power-up";
import { PowerBurst } from "./power-burst";

const PERCENT = 100;

/** Props for {@link LivingFigure}. */
export interface LivingFigureProps {
  /** The hero to show. */
  heroId: HeroId;
  /** Whether they burst with power first. */
  hasAction: boolean;
  /** Called when the hero starts to move. */
  onStart: () => void;
}

/** A hero who is about to act stays hidden until then. Still is a figure that the browser cannot move. */
type State = "loading" | "moving" | "still";

/**
 * The large figure of a hero, who acts, stands and breathes. It is one picture
 * all the time, so its quality never changes. The still picture stays when the
 * browser cannot move it or the player wants less motion.
 *
 * @param props - See {@link LivingFigureProps}.
 * @returns The figure. It is as wide as its parent.
 */
export function LivingFigure({ heroId, hasAction, onStart }: LivingFigureProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>(hasAction ? "loading" : "still");
  const { pictures, chest } = DRAWN_HEROES[heroId];
  const isMoving = state === "moving";
  const isActing = isMoving && hasAction;

  useEffect(() => {
    const host = hostRef.current;
    if (!host || wantsLessMotion()) return;
    // A canvas cannot be used again after its memory was freed, so every start gets a new one.
    const canvas = document.createElement("canvas");
    canvas.className = "size-full";
    host.append(canvas);
    const stop = animateFigure(canvas, DRAWN_HEROES[heroId], {
      hasAction,
      onChange: (hasStarted) => {
        setState(hasStarted ? "moving" : "still");
        if (hasStarted) onStart();
      },
    });
    return () => {
      stop();
      canvas.remove();
    };
  }, [heroId, hasAction, onStart]);

  return (
    <div
      className={cn("relative", state === "loading" && "opacity-0", isActing && "animate-power-shake")}
      style={{ animationDelay: `${GATHER_SECONDS}s` }}
    >
      {/* Light behind the hero. It stands still, because a moving blur is slow on phones. */}
      <div className="absolute inset-0 blur-[2.5rem]">
        <div
          className="size-full bg-accent-light mask-contain mask-no-repeat"
          style={{ maskImage: `url(${pictures.figure})` }}
        />
      </div>
      {isActing && <PowerBurst center={chest} />}
      <HeroImage
        heroId={heroId}
        alt={HERO_SUMMARIES[heroId].name}
        className={cn("relative h-auto w-full max-w-none", isMoving && "opacity-0")}
      />
      <div
        ref={hostRef}
        aria-hidden
        className={cn("absolute", !isMoving && "invisible")}
        style={{ inset: `${-MARGIN * PERCENT}%` }}
      />
    </div>
  );
}
