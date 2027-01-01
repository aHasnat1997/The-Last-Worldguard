import { useNavigate } from "react-router";

import { PlanetImage } from "@/components/game/planet-image";
import { PurchaseDialog } from "@/components/game/purchase-dialog";
import { ResourceList } from "@/components/game/resource-list";
import { ScreenHeader } from "@/components/game/screen-header";
import { KeyHint } from "@/components/ui/key-hint";
import { SlantedButton } from "@/components/ui/slanted-button";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { PLANET_LOOKS } from "@/lib/data/planet-looks";
import {
  selectFightBlock,
  selectPlanetLook,
  selectPlanetName,
  usePlayerStore,
} from "@/stores/player-store";

import { usePlanetActions } from "../hooks/use-planet-actions";
import type { Planet } from "../types";
import { NeedRow } from "./need-row";
import { UpgradeRow } from "./upgrade-row";

const SECTION_TITLE = "text-heading font-light text-muted uppercase";

/** Props for {@link PlanetView}. */
export interface PlanetViewProps {
  /** The planet to show. */
  planet: Planet;
  /** Called with the new planet after the player improves something. */
  onChange: (planet: Planet) => void;
}

/**
 * The planet screen once its data has loaded.
 *
 * @param props - See {@link PlanetViewProps}.
 * @returns The screen's content.
 */
export function PlanetView({ planet, onChange }: PlanetViewProps) {
  const { needs, upgrades } = planet;
  const navigate = useNavigate();
  const heroId = usePlayerStore((state) => state.heroId);
  const name = usePlayerStore(selectPlanetName);
  const look = usePlayerStore(selectPlanetLook);
  const fightBlock = usePlayerStore(selectFightBlock);
  const balance = usePlayerStore((state) => state.balance);
  const { purchase, meetNeed, buyUpgrade } = usePlanetActions(onChange);
  const { getItemProps } = useMenuNavigation({
    count: needs.length + upgrades.length + 1,
    onBack: () => void navigate("/"),
    shortcuts: { a: () => void navigate("/avatar") },
  });

  return (
    <>
      <div className="flex flex-1 flex-wrap gap-x-10">
        <div className="flex min-w-80 flex-1 flex-col">
          <ScreenHeader
            title={name}
            subtitle={`Home of ${HERO_SUMMARIES[heroId].name}, level ${planet.level}`}
          />
          <PlanetImage
            look={look}
            alt={`Planet ${name}, ${PLANET_LOOKS[look].details}`}
            className="-mt-5 -mb-25 -ml-10 h-auto w-147.5 max-w-[calc(100%+2.5rem)] max-md:hidden"
          />
        </div>

        <div className="flex w-146 max-w-full flex-col max-md:w-full">
          <ResourceList
            amounts={balance}
            className="mt-1.5 mb-7 justify-end gap-x-7.5 text-title short:mb-2"
          />
          <h2 className={SECTION_TITLE}>Your people need</h2>
          <ul className="mt-2.25 flex flex-col gap-2.25">
            {needs.map((need, index) => (
              <NeedRow
                key={need.id}
                need={need}
                item={getItemProps(index)}
                onSelect={() => meetNeed(need)}
              />
            ))}
          </ul>
          <h2 className={`${SECTION_TITLE} mt-6 mb-1.5 short:mt-3`}>Upgrades</h2>
          <ul className="pr-4">
            {upgrades.map((upgrade, index) => (
              <UpgradeRow
                key={upgrade.id}
                upgrade={upgrade}
                item={getItemProps(needs.length + index)}
                onSelect={() => buyUpgrade(upgrade)}
              />
            ))}
          </ul>
        </div>
      </div>

      <footer className="relative mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 short:sticky short:bottom-0 short:z-10 short:mt-3 short:bg-panel short:py-1 short:-mx-8 short:px-8">
        <KeyHint keyName="Esc" to="/">
          Back
        </KeyHint>
        <KeyHint keyName="A" to="/avatar">
          My avatar
        </KeyHint>
        <SlantedButton
          {...getItemProps(needs.length + upgrades.length)}
          size="lg"
          to="/battle"
          disabledReason={fightBlock}
          className="ml-auto"
        >
          Challenge a planet
        </SlantedButton>
      </footer>
      <PurchaseDialog purchase={purchase} />
    </>
  );
}
