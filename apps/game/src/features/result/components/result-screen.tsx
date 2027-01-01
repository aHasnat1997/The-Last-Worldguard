import { GameScreen } from "@/components/game/game-screen";
import { NoFight } from "@/components/game/no-fight";
import { useMatchStore } from "@/stores/match-store";

import { OnlineResultView } from "./online-result-view";
import { ResultView } from "./result-view";

/**
 * Shows how the last fight ended.
 *
 * @returns The screen.
 */
export function ResultScreen() {
  const challenge = useMatchStore((state) => state.challenge);
  const outcome = useMatchStore((state) => state.outcome);

  if (!challenge || !outcome) return <NoFight />;
  const View = challenge.online ? OnlineResultView : ResultView;
  return (
    <GameScreen title={outcome === "won" ? "Victory" : "Defeat"} backdrop="space" dimmed>
      <View challenge={challenge} outcome={outcome} />
    </GameScreen>
  );
}
