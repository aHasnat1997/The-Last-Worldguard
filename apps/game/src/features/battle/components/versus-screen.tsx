import { useCallback } from "react";
import { Navigate, useParams } from "react-router";

import { GameScreen } from "@/components/game/game-screen";
import { AsyncView } from "@/components/ui/async-view";
import { useAsyncData } from "@/hooks/use-async-data";
import { isHeroId } from "@/lib/data/heroes";
import { selectIsFighting, useMatchStore } from "@/stores/match-store";
import { selectGround, selectPlanetName, usePlayerStore } from "@/stores/player-store";
import type { HeroId } from "@/types/hero";

import { fetchBattle } from "../data/battle-api";
import { VersusView } from "./versus-view";

/**
 * Shows both sides before a battle. While a fight is going on it leads back to
 * that fight, so nobody can stake twice. An address without a planet to fight
 * leads to the choice of planets.
 *
 * @returns The screen.
 */
export function VersusScreen() {
  const { heroId = "" } = useParams();
  const ownHeroId = usePlayerStore((player) => player.heroId);
  const isFighting = useMatchStore(selectIsFighting);

  if (isFighting) return <Navigate to="/fight" replace />;
  if (!isHeroId(heroId) || heroId === ownHeroId) return <Navigate to="/battle" replace />;
  return (
    <GameScreen title="Battle">
      <Versus opponentId={heroId} />
    </GameScreen>
  );
}

/**
 * Loads the battle against one planet.
 *
 * @param props - The other side.
 * @param props.opponentId - The hero who guards the other planet.
 * @returns The battle.
 */
function Versus({ opponentId }: { opponentId: HeroId }) {
  const heroId = usePlayerStore((player) => player.heroId);
  const planet = usePlayerStore(selectPlanetName);
  const ground = usePlayerStore(selectGround);
  const state = useAsyncData(
    useCallback(
      () => fetchBattle({ heroId, planet, ground }, opponentId),
      [heroId, planet, ground, opponentId],
    ),
  );

  return <AsyncView state={state}>{(battle) => <VersusView battle={battle} />}</AsyncView>;
}
