import { KeyHint } from "@/components/ui/key-hint";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { useMatchStore } from "@/stores/match-store";
import type { Challenge } from "@/types/match";

import { usePause } from "../hooks/use-pause";
import type { FightStatus } from "../types";
import { Battleground } from "./battleground";
import { FighterHud } from "./fighter-hud";
import { HitCounter } from "./hit-counter";
import { PauseMenu } from "./pause-menu";
import { PowerMeter } from "./power-meter";
import { RoundTimer } from "./round-timer";

/** Props for {@link FightView}. */
export interface FightViewProps {
  /** Who fights, and where. */
  challenge: Challenge;
  /** The moment to show. */
  status: FightStatus;
}

/**
 * The fight screen once its data has loaded.
 *
 * @param props - See {@link FightViewProps}.
 * @returns The screen's content.
 */
export function FightView({ challenge, status }: FightViewProps) {
  const { grounds } = challenge;
  const { left, right } = status.fighters;
  const heroes = { left: challenge.player.heroId, right: challenge.opponent.heroId };
  const finish = useMatchStore((state) => state.finish);
  const controls = usePause();
  useMenuNavigation({ count: 0, onBack: controls.pause });

  return (
    <>
      <h1 className="sr-only">
        {HERO_SUMMARIES[heroes.left].name} against {HERO_SUMMARIES[heroes.right].name}
      </h1>
      <Battleground heroes={heroes} />
      <div className="grid grid-cols-[1fr_10.5rem_1fr] items-start max-sm:grid-cols-[1fr_7rem_1fr]">
        <FighterHud
          heroId={heroes.left}
          status={left}
          totalRounds={grounds.length}
          side="left"
        />
        <RoundTimer
          secondsLeft={status.secondsLeft}
          round={status.round}
          ground={grounds[status.round - 1] ?? ""}
        />
        <FighterHud
          heroId={heroes.right}
          status={right}
          totalRounds={grounds.length}
          side="right"
        />
      </div>
      <HitCounter hits={status.hits} />
      <footer className="mt-auto grid grid-cols-[1fr_auto_1fr] items-end gap-6">
        <PowerMeter name={HERO_SUMMARIES[heroes.left].name} power={left.power} side="left" />
        <KeyHint keyName="Esc" onClick={controls.pause}>
          Pause
        </KeyHint>
        <PowerMeter name={HERO_SUMMARIES[heroes.right].name} power={right.power} side="right" />
      </footer>
      <PauseMenu controls={controls} onFinish={finish} />
    </>
  );
}
