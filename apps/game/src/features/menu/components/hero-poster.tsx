import { GroundImage } from "@/components/game/ground-image";
import { getGroundTitle } from "@/lib/data/grounds";
import { selectGround, usePlayerStore } from "@/stores/player-store";

import { HERO_PLACES } from "../data/hero-places";
import { PaintStrokes } from "./paint-strokes";
import { PosterHero } from "./poster-hero";

/**
 * The player's hero on their own planet, in front of the name of the
 * game, whose lettering fits the planet. Everything takes the colors of the hero.
 *
 * The layers overlap and run off the screen on purpose, so they have absolute
 * positions. Their sizes follow the height of the window, so that the hero
 * always stands between the words.
 *
 * @returns The picture. It fills its parent.
 */
export function HeroPoster() {
  const heroId = usePlayerStore((state) => state.heroId);
  const ground = usePlayerStore(selectGround);

  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <GroundImage planet={ground} />
      {/* The hero's power lights up the planet, and its edges step back. */}
      <div className="absolute inset-0 bg-radial-[70%_80%_at_50%_70%] from-accent/55 via-accent-dark/25 via-60% to-ink/55" />
      {/* The picture is a stencil for the colors behind it. */}
      <div
        className="absolute top-[11svh] left-1/2 max-md:portrait:top-[20svh] aspect-[2260/1020] w-[min(96vw,158svh)] -translate-x-1/2 bg-linear-to-b from-white from-45% via-accent-glow via-68% to-accent/10 mask-contain mask-center mask-no-repeat"
        style={{ maskImage: `url(${getGroundTitle(ground)})` }}
      />
      <div className="absolute top-[40svh] left-1/2 h-[60svh] w-[80svh] -translate-x-1/2 bg-radial from-accent-glow/40 to-transparent to-70%" />
      <div className="absolute top-[11svh] left-1/2 w-[min(130vw,110svh)] -translate-x-1/2">
        <div className={HERO_PLACES[heroId]}>
          <PosterHero key={heroId} heroId={heroId} />
        </div>
      </div>
      <PaintStrokes />
      <div className="absolute inset-x-0 top-0 h-35 bg-linear-to-b from-ink/90 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-55 bg-linear-to-t from-ink from-10% to-transparent" />
    </div>
  );
}
