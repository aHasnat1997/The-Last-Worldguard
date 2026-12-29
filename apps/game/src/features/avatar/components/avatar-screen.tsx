import { GameScreen } from "@/components/game/game-screen";
import { AsyncView } from "@/components/ui/async-view";
import { useAsyncData } from "@/hooks/use-async-data";

import { fetchAvatar } from "../data/avatar-api";
import { AvatarView } from "./avatar-view";

/**
 * Shows the player's avatar and lets them heal and strengthen it.
 *
 * @returns The screen.
 */
export function AvatarScreen() {
  const state = useAsyncData(fetchAvatar);

  return (
    <GameScreen title="My avatar" backdrop="space">
      <AsyncView state={state}>
        {(avatar, replace) => <AvatarView avatar={avatar} onChange={replace} />}
      </AsyncView>
    </GameScreen>
  );
}
