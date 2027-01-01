import { useNavigate } from "react-router";

import { PurchaseDialog } from "@/components/game/purchase-dialog";
import { KeyHint } from "@/components/ui/key-hint";
import { SlantedButton } from "@/components/ui/slanted-button";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { useShortfall } from "@/hooks/use-shortfall";
import { selectFightBlock, usePlayerStore } from "@/stores/player-store";
import type { Challenge } from "@/types/match";

import { useBattleActions } from "../hooks/use-battle-actions";
import { ContenderCard } from "./contender-card";
import { RoundInfo } from "./round-info";
import { VersusBanner } from "./versus-banner";

/** Props for {@link VersusView}. */
export interface VersusViewProps {
  /** The battle the player has chosen. */
  battle: Challenge;
}

/**
 * Both sides, their stakes, and the choice to fight.
 *
 * @param props - See {@link VersusViewProps}.
 * @returns The screen's content.
 */
export function VersusView({ battle }: VersusViewProps) {
  const { player, opponent, grounds } = battle;
  const navigate = useNavigate();
  const shortfall = useShortfall(player.stake);
  const fightBlock = usePlayerStore(selectFightBlock);
  const { purchase, fight } = useBattleActions(battle);
  const { selectedIndex, getItemProps } = useMenuNavigation({
    count: 2,
    orientation: "both",
    onBack: () => void navigate("/battle"),
  });
  const variantOf = (index: number) => (index === selectedIndex ? "primary" : "secondary");

  return (
    <>
      <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 bg-panel max-sm:grid-cols-[auto_1fr] px-15 py-3.25 max-md:px-6 short:py-1">
        <KeyHint keyName="Esc" to="/battle">
          Back
        </KeyHint>
        <h1 className="text-center text-banner font-extrabold uppercase max-sm:text-title">
          {player.planet} against {opponent.planet}
        </h1>
      </header>
      <VersusBanner heroes={{ left: player.heroId, right: opponent.heroId }} />
      <div className="bg-panel px-15 pt-3 pb-6.5 max-md:px-6 short:pt-1 short:pb-2">
        <div className="grid min-h-33 short:min-h-0 grid-cols-[1fr_auto_1fr] gap-4 max-sm:grid-cols-2 max-sm:[&>:nth-child(2)]:order-last max-sm:[&>:nth-child(2)]:col-span-2">
          <ContenderCard contender={player} side="left" />
          <RoundInfo grounds={grounds} />
          <ContenderCard contender={opponent} side="right" />
        </div>
        <div className="mt-6 flex flex-wrap items-start justify-center gap-7 short:mt-2">
          <SlantedButton
            {...getItemProps(0)}
            variant={variantOf(0)}
            size="xl"
            disabledReason={fightBlock ?? shortfall}
            onClick={fight}
          >
            Fight
          </SlantedButton>
          <SlantedButton
            {...getItemProps(1)}
            variant={variantOf(1)}
            size="xl"
            to={fightBlock === undefined ? "/battle" : "/planet"}
          >
            {fightBlock === undefined ? "Other planet" : "My planet"}
          </SlantedButton>
        </div>
      </div>
      <PurchaseDialog purchase={purchase} />
    </>
  );
}
