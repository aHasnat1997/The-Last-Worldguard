import { Navigate } from "react-router";

import { GameScreen } from "@/components/game/game-screen";
import { NoFight } from "@/components/game/no-fight";
import { AsyncView } from "@/components/ui/async-view";
import { useAsyncData } from "@/hooks/use-async-data";
import { useMatchStore } from "@/stores/match-store";

import { fetchFightStatus } from "../data/fight-api";
import { FightView } from "./fight-view";

/**
 * Shows the fight the player accepted. Moves on to the result when it ends.
 *
 * @returns The screen.
 */
export function FightScreen() {
  const challenge = useMatchStore((state) => state.challenge);
  const outcome = useMatchStore((state) => state.outcome);
  const state = useAsyncData(fetchFightStatus);

  if (!challenge) return <NoFight />;
  if (outcome) return <Navigate to="/result" replace />;
  return (
    <GameScreen
      title="Fight"
      backdrop="zarok-battleground"
      className="relative isolate px-11 pt-7.5 pb-6 short:px-6 short:pt-3 short:pb-3"
    >
      <AsyncView state={state}>
        {(status) => <FightView challenge={challenge} status={status} />}
      </AsyncView>
    </GameScreen>
  );
}
