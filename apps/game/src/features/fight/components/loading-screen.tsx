import { GroundImage } from "@/components/game/ground-image";
import { HeroImage } from "@/components/game/hero-image";
import { getGroundPreview, LAST_GROUND } from "@/lib/data/grounds";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { HERO_COLORS } from "@/lib/hero-colors";
import { cn } from "@/lib/utils";
import type { Side } from "@/types/hero";
import type { Challenge } from "@/types/match";

import { getLabel, getSides } from "../sides";
import { FightTip } from "./fight-tip";
import { LoadingBar } from "./loading-bar";

/** How bright the heroes are before anything has arrived: only their outline shows. */
const SHADOW = 0.08;

/** Both step in from their own side and look at each other. */
const PLACES: Readonly<Record<Side, { figure: string; image: string; text: string }>> = {
  left: {
    figure: "left-[27%] motion-safe:starting:-translate-x-full",
    image: "",
    text: "",
  },
  right: {
    figure: "left-[73%] motion-safe:starting:translate-x-0",
    image: "-scale-x-100",
    text: "items-end text-right",
  },
};

/** Props for {@link LoadingScreen}. */
export interface LoadingScreenProps {
  /** Who fights, and where. */
  challenge: Challenge;
  /** How much has arrived, from 0 to 1. */
  share: number;
}

/**
 * The wait before a fight: both heroes face each other on the first
 * battleground as shadows, and come into the light the more has arrived.
 *
 * @param props - See {@link LoadingScreenProps}.
 * @returns The screen's content.
 */
export function LoadingScreen({ challenge, share }: LoadingScreenProps) {
  const { own, ...sides } = getSides(challenge);
  const ground = challenge.grounds[0];
  const scenery = ground?.scenery ?? LAST_GROUND;
  const light = SHADOW + (1 - SHADOW) * share;

  return (
    <div className="fixed inset-0 flex flex-col justify-end overflow-hidden bg-ink">
      {/* The small picture is there at once, the large one covers it later. */}
      <img
        src={getGroundPreview(scenery)}
        alt=""
        draggable={false}
        className="absolute inset-0 size-full object-cover"
      />
      <GroundImage planet={scenery} />
      <div className="absolute inset-0 mist [--mist-width:60%]" />
      {(["left", "right"] as const).map((side) => (
        <div
          key={side}
          className={cn(
            "absolute bottom-[6%] h-[92%] w-1/2 -translate-x-1/2 transition-[translate] duration-500 max-md:portrait:bottom-1/5 max-md:portrait:w-3/4 max-md:portrait:h-1/2",
            PLACES[side].figure,
          )}
        >
          <div
            className={cn(
              "size-full transition-[filter] duration-300 motion-reduce:transition-none",
              PLACES[side].image,
            )}
            style={{ filter: `brightness(${String(light)})` }}
          >
            <HeroImage
              heroId={sides[side].heroId}
              alt=""
              className="size-full object-contain object-bottom"
            />
          </div>
        </div>
      ))}
      <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-ink via-ink/75 to-transparent" />
      <p aria-hidden className="absolute top-2/5 left-1/2 -translate-1/2">
        <span className="block lettering text-outline text-hits text-brass transition-[scale] duration-500 motion-safe:starting:scale-200">
          VS
        </span>
      </p>

      <div className="relative mx-auto flex w-full max-w-320 flex-col gap-4 px-11 pb-8 max-sm:px-6 short:gap-1.5 short:pb-3">
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-4 max-sm:grid-cols-2">
          {(["left", "right"] as const).map((side) => (
            <div
              key={side}
              className={cn(
                "flex min-w-0 flex-col",
                PLACES[side].text,
                side === "right" && "order-last",
              )}
            >
              <h2
                className={cn(
                  "lettering text-outline text-display max-md:text-name short:text-name",
                  HERO_COLORS[sides[side].heroId].name,
                )}
              >
                {HERO_SUMMARIES[sides[side].heroId].name}
              </h2>
              <p className="max-w-full truncate text-note font-medium text-lift">
                {getLabel(sides[side], side === own)}
              </p>
            </div>
          ))}
          <p className="text-center text-action font-extrabold text-lift uppercase max-sm:order-first max-sm:col-span-2 short:text-title">
            Round 1, {ground?.planet ?? LAST_GROUND}
          </p>
        </div>
        <LoadingBar
          share={share}
          heroes={{ left: sides.left.heroId, right: sides.right.heroId }}
        />
        <FightTip heroId={challenge.player.heroId} />
      </div>
    </div>
  );
}
