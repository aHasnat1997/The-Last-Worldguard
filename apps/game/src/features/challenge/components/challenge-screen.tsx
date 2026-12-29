import { useCallback } from "react";
import { Navigate } from "react-router";

import { GameScreen } from "@/components/game/game-screen";
import { AsyncView } from "@/components/ui/async-view";
import { SlantedButton } from "@/components/ui/slanted-button";
import { StatusMessage } from "@/components/ui/status-message";
import { useAsyncData } from "@/hooks/use-async-data";
import { useMatchStore } from "@/stores/match-store";
import { selectGround, selectPlanetName, usePlayerStore } from "@/stores/player-store";

import { fetchChallenge } from "../data/challenge-api";
import { ChallengeView } from "./challenge-view";

/**
 * Shows an incoming challenge. While a fight is going on it leads back to that
 * fight, so nobody can stake twice.
 *
 * @returns The screen.
 */
export function ChallengeScreen() {
  const heroId = usePlayerStore((player) => player.heroId);
  const planet = usePlayerStore(selectPlanetName);
  const ground = usePlayerStore(selectGround);
  const state = useAsyncData(
    useCallback(() => fetchChallenge({ heroId, planet, ground }), [heroId, planet, ground]),
  );
  const isFighting = useMatchStore((match) => match.challenge !== null && match.outcome === null);

  if (isFighting) return <Navigate to="/fight" replace />;
  return (
    <GameScreen title="Challenge">
      <AsyncView state={state}>
        {(challenge) =>
          challenge ? (
            <ChallengeView challenge={challenge} />
          ) : (
            <StatusMessage
              title="No challenges"
              description="No planet is challenging you right now."
            >
              <SlantedButton to="/planet">My planet</SlantedButton>
            </StatusMessage>
          )
        }
      </AsyncView>
    </GameScreen>
  );
}
