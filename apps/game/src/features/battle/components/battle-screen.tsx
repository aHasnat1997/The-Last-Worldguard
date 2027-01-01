import { Navigate } from "react-router";

import { GameScreen } from "@/components/game/game-screen";
import { AsyncView } from "@/components/ui/async-view";
import { useAsyncData } from "@/hooks/use-async-data";
import { selectIsFighting, useMatchStore } from "@/stores/match-store";

import { fetchOpponents } from "../data/battle-api";
import { PlanetPicker } from "./planet-picker";

/**
 * The first step of a battle: which planet to fight. While a fight is going on
 * it leads back to that fight.
 *
 * @returns The screen.
 */
export function BattleScreen() {
  const state = useAsyncData(fetchOpponents);
  const isFighting = useMatchStore(selectIsFighting);

  if (isFighting) return <Navigate to="/fight" replace />;
  return (
    <GameScreen title="Choose a planet" className="max-w-none">
      <AsyncView state={state}>{(opponents) => <PlanetPicker opponents={opponents} />}</AsyncView>
    </GameScreen>
  );
}
