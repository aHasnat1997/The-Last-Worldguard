import { useCallback } from "react";
import { useNavigate } from "react-router";

import { HeroShowcase } from "@/components/game/hero-showcase";
import { LevelProgress } from "@/components/game/level-progress";
import { ScreenHeader } from "@/components/game/screen-header";
import { AsyncView } from "@/components/ui/async-view";
import { KeyHint } from "@/components/ui/key-hint";
import { SlantedButton } from "@/components/ui/slanted-button";
import { useAsyncData } from "@/hooks/use-async-data";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import type { Challenge, Outcome } from "@/types/match";

import { fetchAftermath } from "../data/result-api";
import { PeopleStatus } from "./people-status";
import { StakeTable } from "./stake-table";

/** Props for {@link ResultView}. */
export interface ResultViewProps {
  /** The fight that ended. */
  challenge: Challenge;
  /** How it ended. */
  outcome: Outcome;
}

/**
 * The victory or defeat screen.
 *
 * @param props - See {@link ResultViewProps}.
 * @returns The screen's content.
 */
export function ResultView({ challenge, outcome }: ResultViewProps) {
  const hasWon = outcome === "won";
  const { player, opponent } = challenge;
  const winner = HERO_SUMMARIES[hasWon ? player.heroId : opponent.heroId];
  const rematch = `/battle/${opponent.heroId}`;
  const navigate = useNavigate();
  const aftermath = useAsyncData(useCallback(() => fetchAftermath(challenge, outcome), [challenge, outcome]));
  const { getItemProps } = useMenuNavigation({
    count: 1,
    onBack: () => void navigate("/planet"),
    shortcuts: { r: () => void navigate(rematch) },
  });

  return (
    <div className="grid flex-1 sm:grid-cols-[55fr_45fr]">
      <div className="flex flex-col px-15 pt-11 pb-8.5 max-md:px-6 short:pt-2 short:pb-2">
        <ScreenHeader
          title={hasWon ? "Victory" : "Defeat"}
          subtitle={`${player.planet} against ${opponent.planet}`}
        />
        <div className="mt-9 flex max-w-140 flex-col gap-8.5 short:mt-2 short:gap-2">
          <StakeTable challenge={challenge} outcome={outcome} />
          <AsyncView state={aftermath}>
            {(data) => (
              <div className="flex flex-col gap-3 short:gap-1">
                <LevelProgress progress={data.progress} />
                <PeopleStatus player={data} />
              </div>
            )}
          </AsyncView>
        </div>
        <footer className="mt-auto flex flex-wrap items-center gap-6.5 pt-6 short:gap-2 short:pt-2">
          <SlantedButton {...getItemProps(0)} size="lg" to="/planet">
            Return to {player.planet}
          </SlantedButton>
          <KeyHint keyName="R" to={rematch}>
            Rematch
          </KeyHint>
        </footer>
      </div>
      <HeroShowcase
        heroId={winner.id}
        title={`${winner.name} wins`}
        titleAs="p"
        caption={hasWon ? `${player.planet} will eat tonight` : `${opponent.planet} takes both stakes`}
        closeUp
      >
        <p className="w-full px-4 text-note font-medium text-brass-light short:hidden">“{winner.quote}”</p>
      </HeroShowcase>
    </div>
  );
}
