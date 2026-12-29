import { useCallback } from "react";

import { GameScreen } from "@/components/game/game-screen";
import { AsyncView } from "@/components/ui/async-view";
import { useAsyncData } from "@/hooks/use-async-data";
import { usePlayerStore } from "@/stores/player-store";

import { fetchAvatar } from "../data/avatar-api";
import { AvatarView } from "./avatar-view";

/**
 * Shows the player's avatar and lets them heal and strengthen it.
 *
 * @returns The screen.
 */
export function AvatarScreen() {
  const heroId = usePlayerStore((player) => player.heroId);
  const state = useAsyncData(useCallback(() => fetchAvatar(heroId), [heroId]));

  return (
    <GameScreen title="My avatar" backdrop="space" dimmed>
      <AsyncView state={state}>
        {(avatar, replace) => <AvatarView avatar={avatar} onChange={replace} />}
      </AsyncView>
    </GameScreen>
  );
}
