import { useState } from "react";
import { useNavigate } from "react-router";

import { HeroShowcase } from "@/components/game/hero-showcase";
import { PurchaseDialog } from "@/components/game/purchase-dialog";
import { KeyHint } from "@/components/ui/key-hint";
import { StatusMessage } from "@/components/ui/status-message";
import { Tabs } from "@/components/ui/tabs";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { getHeroPath, HERO_SUMMARIES } from "@/lib/data/heroes";
import { selectPlanetName, usePlayerStore } from "@/stores/player-store";

import { useAvatarActions } from "../hooks/use-avatar-actions";
import type { Avatar } from "../types";
import { PowersPanel } from "./powers-panel";
import { UpgradeButton } from "./upgrade-button";

const POWERS_TAB = "powers";

/** Props for {@link AvatarView}. */
export interface AvatarViewProps {
  /** The avatar to show. */
  avatar: Avatar;
  /** Called with the new avatar after an upgrade. */
  onChange: (avatar: Avatar) => void;
}

/**
 * The avatar screen once its data has loaded.
 *
 * @param props - See {@link AvatarViewProps}.
 * @returns The screen's content.
 */
export function AvatarView({ avatar, onChange }: AvatarViewProps) {
  const { level, powers } = avatar;
  const heroId = usePlayerStore((state) => state.heroId);
  const heroPath = getHeroPath(heroId);
  const planetName = usePlayerStore(selectPlanetName);
  const navigate = useNavigate();
  const [tab, setTab] = useState(POWERS_TAB);
  const [powerIndex, setPowerIndex] = useState(0);
  const { purchase, upgrade } = useAvatarActions(heroId, onChange);
  const isPowersTab = tab === POWERS_TAB;
  const chosenPower = powers[powerIndex];
  // The powers come first, then the upgrade button.
  const { getItemProps } = useMenuNavigation({
    count: isPowersTab ? powers.length + 1 : 0,
    onBack: () => void navigate("/"),
    shortcuts: { i: () => void navigate(heroPath) },
  });

  return (
    <div className="grid flex-1 sm:grid-cols-[35fr_45fr]">
      <HeroShowcase
        heroId={heroId}
        caption={`Worldguard of ${planetName}, level ${level}`}
      >
        <KeyHint keyName="I" to={heroPath}>
          Story
        </KeyHint>
      </HeroShowcase>
      <div className="flex min-w-0 flex-col pt-11 pr-15 pb-7 pl-12.5 max-md:pr-6 max-md:pl-6 short:pt-4 short:pb-0">
        <Tabs
          label="Avatar"
          activeId={tab}
          onChange={setTab}
          items={[
            {
              id: POWERS_TAB,
              label: "Powers",
              content: (
                <PowersPanel
                  title={`${HERO_SUMMARIES[heroId].element} powers`}
                  powers={powers}
                  getItemProps={getItemProps}
                  onChoose={setPowerIndex}
                  onUpgrade={upgrade}
                />
              ),
            },
            { id: "look", label: "Look", content: <StatusMessage title="Coming soon" /> },
            {
              id: "collectibles",
              label: "Collectibles",
              content: <StatusMessage title="Coming soon" />,
            },
          ]}
        />
        <footer className="mt-auto flex flex-wrap items-center gap-4 pt-6 short:flex-nowrap short:sticky short:bottom-0 short:z-10 short:bg-panel short:py-1 short:-mx-4 short:px-4">
          <KeyHint keyName="Esc" to="/">
            Back
          </KeyHint>
          {isPowersTab && chosenPower && (
            <UpgradeButton
              power={chosenPower}
              item={getItemProps(powers.length)}
              onSelect={() => upgrade(chosenPower)}
            />
          )}
        </footer>
      </div>
      <PurchaseDialog purchase={purchase} />
    </div>
  );
}
