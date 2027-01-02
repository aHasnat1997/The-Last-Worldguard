import { useCallback, useState } from "react";
import { Navigate } from "react-router";

import { GameScreen } from "@/components/game/game-screen";
import { NoFight } from "@/components/game/no-fight";
import { AsyncView } from "@/components/ui/async-view";
import { useAsyncData } from "@/hooks/use-async-data";
import { useMatchStore } from "@/stores/match-store";
import type { Challenge } from "@/types/match";

import { FightView } from "./fight-view";
import { LoadingScreen } from "./loading-screen";

/**
 * Shows the fight the player accepted. Moves on to the result when it ends.
 *
 * @returns The screen.
 */
export function FightScreen() {
  const challenge = useMatchStore((state) => state.challenge);
  const outcome = useMatchStore((state) => state.outcome);

  if (!challenge) return <NoFight />;
  if (outcome) return <Navigate to="/result" replace />;
  return <Arena challenge={challenge} />;
}

/**
 * Loads the stage. Phaser is large, so it is only downloaded for a fight.
 *
 * @param props - The component's props.
 * @param props.challenge - Who fights, and where.
 * @returns The screen while there is a fight.
 */
function Arena({ challenge }: { challenge: Challenge }) {
  const [progress, setProgress] = useState(0);
  const load = useCallback(async () => {
    const { prepareStage } = await import("../stage/create-stage");
    return prepareStage(challenge, setProgress);
  }, [challenge]);
  const state = useAsyncData(load);

  return (
    <GameScreen
      title="Fight"
      className="relative px-11 pt-7.5 pb-6 short:px-6 short:pt-3 short:pb-3"
    >
      <AsyncView state={state} loading={<LoadingScreen challenge={challenge} share={progress} />}>
        {(start) => <FightView challenge={challenge} start={start} />}
      </AsyncView>
    </GameScreen>
  );
}
