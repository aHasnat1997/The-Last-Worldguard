import { useNavigate } from "react-router";

import { PurchaseDialog } from "@/components/game/purchase-dialog";
import { KeyHint } from "@/components/ui/key-hint";
import { SlantedButton } from "@/components/ui/slanted-button";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { useShortfall } from "@/hooks/use-shortfall";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import type { Challenge } from "@/types/match";

import { useChallengeActions } from "../hooks/use-challenge-actions";
import { ContenderCard } from "./contender-card";
import { RoundInfo } from "./round-info";
import { VersusBanner } from "./versus-banner";

/** Props for {@link ChallengeView}. */
export interface ChallengeViewProps {
  /** The challenge waiting for an answer. */
  challenge: Challenge;
}

/**
 * The challenge screen once its data has loaded.
 *
 * @param props - See {@link ChallengeViewProps}.
 * @returns The screen's content.
 */
export function ChallengeView({ challenge }: ChallengeViewProps) {
  const { player, opponent, grounds } = challenge;
  const navigate = useNavigate();
  const shortfall = useShortfall(player.stake);
  const { purchase, accept, decline } = useChallengeActions(challenge);
  const { selectedIndex, getItemProps } = useMenuNavigation({
    count: 2,
    orientation: "both",
    onBack: () => void navigate("/"),
  });
  const variantOf = (index: number) => (index === selectedIndex ? "primary" : "secondary");

  return (
    <>
      <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 bg-panel max-sm:grid-cols-[auto_1fr] px-15 py-3.25 max-md:px-6 short:py-1">
        <KeyHint keyName="Esc" to="/">
          Back
        </KeyHint>
        <h1 className="text-center text-banner font-extrabold uppercase max-sm:text-title">
          {HERO_SUMMARIES[opponent.heroId].planet} challenges you
        </h1>
      </header>
      <VersusBanner heroes={{ left: player.heroId, right: opponent.heroId }} />
      <div className="bg-panel px-15 pt-3 pb-6.5 max-md:px-6 short:pt-1 short:pb-2">
        <div className="grid min-h-33 short:min-h-0 grid-cols-[1fr_auto_1fr] gap-4 max-sm:grid-cols-2 max-sm:[&>:nth-child(2)]:order-last max-sm:[&>:nth-child(2)]:col-span-2">
          <ContenderCard contender={player} side="left" />
          <RoundInfo grounds={grounds} />
          <ContenderCard contender={opponent} side="right" />
        </div>
        <div className="mt-12 flex flex-wrap items-start justify-center gap-7 short:mt-2">
          <SlantedButton
            {...getItemProps(0)}
            variant={variantOf(0)}
            size="xl"
            disabledReason={shortfall}
            onClick={accept}
          >
            Accept the fight
          </SlantedButton>
          <SlantedButton
            {...getItemProps(1)}
            variant={variantOf(1)}
            size="xl"
            onClick={() => void decline()}
          >
            Decline
          </SlantedButton>
        </div>
      </div>
      <PurchaseDialog purchase={purchase} />
    </>
  );
}
