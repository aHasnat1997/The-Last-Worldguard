import { useNavigate } from "react-router";

import { GroundImage } from "@/components/game/ground-image";
import { HeroImage } from "@/components/game/hero-image";
import { PlanetImage } from "@/components/game/planet-image";
import { Action } from "@/components/ui/action";
import { KeyHint } from "@/components/ui/key-hint";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { HERO_COLORS } from "@/lib/hero-colors";
import { cn } from "@/lib/utils";
import { usePlayerStore } from "@/stores/player-store";

import type { Opponent } from "../data/battle-api";

/** How many planets are in a row. Keep it the same as in the class of the list. */
const COLUMNS = 5;

/** Props for {@link PlanetPicker}. */
export interface PlanetPickerProps {
  /** Every planet. Give enough to fill every row. */
  opponents: readonly Opponent[];
}

/**
 * All planets of the galaxy. The one under the cursor shows its battleground
 * and its guardian behind the list. The player's own planet is there too, but
 * cannot be fought.
 *
 * @param props - See {@link PlanetPickerProps}.
 * @returns The screen's content.
 */
export function PlanetPicker({ opponents }: PlanetPickerProps) {
  const navigate = useNavigate();
  const ownHeroId = usePlayerStore((player) => player.heroId);
  const { selectedIndex, getItemProps } = useMenuNavigation({
    count: opponents.length,
    initialIndex: opponents.findIndex(({ heroId }) => heroId !== ownHeroId),
    columns: COLUMNS,
    onBack: () => void navigate("/play"),
  });
  const selected = opponents[selectedIndex];

  return (
    <>
      {selected && <Guardian heroId={selected.heroId} />}
      <div className="flex w-3/5 flex-1 flex-col pt-9 pb-7 pl-15 max-md:w-3/5 max-md:pl-6 max-md:portrait:w-full max-md:portrait:pr-6 short:pt-3 short:pb-2">
        <h1 className="text-banner font-extrabold uppercase short:text-title">Choose a planet to fight</h1>
        <ul aria-label="Planets" className="mt-5 grid grid-cols-5 gap-x-3 gap-y-3 short:mt-2 short:gap-y-1">
          {opponents.map(({ heroId }, index) => {
            const { name, planet } = HERO_SUMMARIES[heroId];
            const isOwn = heroId === ownHeroId;
            return (
              <li key={heroId}>
                <Action
                  {...getItemProps(index)}
                  aria-label={isOwn ? `${planet}, your planet` : `Fight ${name} on ${planet}`}
                  to={`/battle/${heroId}`}
                  disabled={isOwn}
                  className="group flex w-full flex-col border-b-4 border-transparent bg-ink/60 pt-2 text-center transition-colors hover:text-brass-light data-disabled:cursor-not-allowed data-disabled:text-muted data-selected:border-accent-light data-selected:bg-ink/85"
                >
                  <PlanetImage
                    look={planet}
                    alt=""
                    className="h-auto w-full px-1 transition-transform group-data-disabled:opacity-40 group-data-selected:scale-110"
                  />
                  <span className="w-full py-1 text-note font-extrabold uppercase max-md:text-caption">{planet}</span>
                </Action>
              </li>
            );
          })}
        </ul>
        {selected && <Facts opponent={selected} isOwn={selected.heroId === ownHeroId} />}
        <footer className="mt-auto flex items-center gap-8 pt-4 short:pt-1">
          <KeyHint keyName="Esc" to="/play">
            Back
          </KeyHint>
          <KeyHint keyName="Enter" className="max-md:hidden short:hidden">
            Fight
          </KeyHint>
        </footer>
      </div>
    </>
  );
}

/**
 * The selected planet and its guardian, behind everything else. The layers
 * overlap on purpose, so they have absolute positions.
 *
 * @param props - The guardian.
 * @param props.heroId - Who guards the planet.
 * @returns The picture.
 */
function Guardian({ heroId }: Pick<Opponent, "heroId">) {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <GroundImage planet={HERO_SUMMARIES[heroId].planet} />
      <div className="absolute inset-0 bg-linear-to-r from-ink/90 from-35% to-ink/10 to-75%" />
      {/* The hero looks at the list, where the player's next fight is chosen. */}
      <div key={heroId} className="absolute top-[7svh] left-4/5 w-[min(60vw,100svh)] -translate-x-1/2 max-md:portrait:hidden">
        <HeroImage heroId={heroId} alt="" className="h-auto w-full animate-rise -scale-x-100" />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-ink to-transparent" />
    </div>
  );
}

/**
 * What the player should know about the selected planet.
 *
 * @param props - The planet.
 * @param props.opponent - Its guardian and their strength.
 * @param props.isOwn - Whether it is the player's own planet.
 * @returns The text. Screen readers hear it when the selection moves.
 */
function Facts({ opponent, isOwn }: { opponent: Opponent; isOwn: boolean }) {
  const { name, title, planet, element } = HERO_SUMMARIES[opponent.heroId];

  return (
    <section aria-live="polite" className="mt-5 short:mt-1">
      <h2 className={cn("origin-bottom-left lettering text-name short:text-title", HERO_COLORS[opponent.heroId].name)}>
        {name}
      </h2>
      <p className="font-medium">
        {title}, guardian of {planet}
      </p>
      <p className="font-medium text-muted">
        {isOwn ? "This is your own hero. Choose another planet." : `Level ${opponent.level}, power of ${element.toLowerCase()}`}
      </p>
    </section>
  );
}
