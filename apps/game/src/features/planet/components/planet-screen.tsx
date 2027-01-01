import { GameScreen } from "@/components/game/game-screen";
import { AsyncView } from "@/components/ui/async-view";
import { useAsyncData } from "@/hooks/use-async-data";

import { fetchPlanet } from "../data/planet-api";
import { PlanetView } from "./planet-view";

/**
 * Shows the player's planet and lets them look after it.
 *
 * @returns The screen.
 */
export function PlanetScreen() {
  const state = useAsyncData(fetchPlanet);

  return (
    <GameScreen title="My planet" backdrop="home" dimmed className="pt-9.5 pr-14 pb-7 pl-15 short:px-8 short:pt-4 short:pb-0">
      <AsyncView state={state}>
        {(planet, replace) => <PlanetView planet={planet} onChange={replace} />}
      </AsyncView>
    </GameScreen>
  );
}
