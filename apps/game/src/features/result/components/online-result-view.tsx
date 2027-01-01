import { useCallback } from "react";
import { useNavigate } from "react-router";

import { HeroShowcase } from "@/components/game/hero-showcase";
import { ScreenHeader } from "@/components/game/screen-header";
import { KeyHint } from "@/components/ui/key-hint";
import { AsyncView } from "@/components/ui/async-view";
import { SlantedButton } from "@/components/ui/slanted-button";
import { useAsyncData } from "@/hooks/use-async-data";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { useOnlineStore, type OnlineState } from "@/stores/online-store";
import { selectFightBlock, usePlayerStore } from "@/stores/player-store";

import { fetchAftermath } from "../data/result-api";
import { PeopleStatus } from "./people-status";
import type { ResultViewProps } from "./result-view";

/**
 * Tells how things stand with a rematch.
 *
 * @param state - The online state.
 * @param name - The opponent.
 * @returns One sentence.
 */
function describeRematch({ rematch, isAlone }: Pick<OnlineState, "rematch" | "isAlone">, name: string): string {
  if (isAlone) return `${name} is not here any more.`;
  if (rematch.isWanted) return `Waiting for ${name}...`;
  if (rematch.isOffered) return `${name} wants a rematch!`;
  return "Fight again? It starts when you both want it.";
}

/**
 * The end of a fight against another player: who won, and whether to fight again.
 *
 * @param props - See `ResultViewProps`.
 * @returns The screen's content.
 */
export function OnlineResultView({ challenge, outcome }: ResultViewProps) {
  const { player, opponent } = challenge;
  const hasWon = outcome === "won";
  const winner = hasWon ? player : opponent;
  const hero = HERO_SUMMARIES[winner.heroId];
  const rival = opponent.name ?? opponent.planet;
  const navigate = useNavigate();
  const { notice, rematch, isAlone, askRematch } = useOnlineStore();
  const aftermath = useAsyncData(useCallback(() => fetchAftermath(challenge, outcome), [challenge, outcome]));
  const fightBlock = usePlayerStore(selectFightBlock);
  const canAsk = !isAlone && !rematch.isWanted && fightBlock === undefined;
  const { selectedIndex, getItemProps } = useMenuNavigation({
    count: 2,
    // A rematch is only the first choice while it is possible.
    initialIndex: isAlone ? 1 : 0,
    orientation: "both",
    onBack: () => void navigate("/"),
    shortcuts: canAsk ? { r: askRematch } : {},
  });
  const variantOf = (index: number) => (index === selectedIndex ? "primary" : "secondary");

  return (
    <div className="grid flex-1 sm:grid-cols-[55fr_45fr]">
      <div className="flex flex-col px-15 pt-11 pb-8.5 max-md:px-6 short:pt-4 short:pb-2">
        <ScreenHeader
          title={hasWon ? "Victory" : "Defeat"}
          subtitle={`${player.name ?? player.planet} against ${rival}`}
        />
        {notice !== null && <p className="mt-6 text-heading font-medium short:mt-2">{notice}</p>}
        <p role="status" className="mt-9 text-heading font-medium text-brass-light short:mt-4">
          {describeRematch({ rematch, isAlone }, rival)}
        </p>
        <div className="mt-2">
          <AsyncView state={aftermath}>{(data) => <PeopleStatus player={data} />}</AsyncView>
        </div>
        <div className="mt-6 flex flex-wrap items-start gap-5 short:mt-3">
          <SlantedButton
            {...getItemProps(0)}
            variant={variantOf(0)}
            size="lg"
            disabled={!canAsk}
            disabledReason={isAlone ? undefined : fightBlock}
            onClick={askRematch}
          >
            Rematch
          </SlantedButton>
          <SlantedButton {...getItemProps(1)} variant={variantOf(1)} size="lg" to="/">
            Main screen
          </SlantedButton>
        </div>
        <footer className="mt-auto pt-6 short:pt-2">
          <KeyHint keyName="Esc" to="/">
            Main screen
          </KeyHint>
        </footer>
      </div>
      <HeroShowcase
        heroId={winner.heroId}
        title={`${winner.name ?? hero.name} wins`}
        titleAs="p"
        caption={`${hero.name} of ${winner.planet}`}
        closeUp
      >
        <p className="w-full px-4 text-note font-medium text-brass-light short:hidden">
          “{hero.quote}”
        </p>
      </HeroShowcase>
    </div>
  );
}
