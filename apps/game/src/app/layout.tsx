import { useLayoutEffect } from "react";
import { Outlet } from "react-router";

import { GameSound } from "@/app/game-sound";
import { RouteAnnouncer } from "@/app/route-announcer";
import { AsyncView } from "@/components/ui/async-view";
import { useAsyncData } from "@/hooks/use-async-data";
import { usePlayerStore } from "@/stores/player-store";

/**
 * Loads what every screen needs, then shows the current route. The interface
 * takes the colors of the player's hero.
 *
 * @returns The app's frame.
 */
export function Layout() {
  const balance = useAsyncData(usePlayerStore((state) => state.loadBalance));
  const heroId = usePlayerStore((state) => state.heroId);

  // On the page itself, because dialogs open outside of this component.
  useLayoutEffect(() => {
    document.documentElement.dataset.hero = heroId;
  }, [heroId]);

  return (
    <div className="flex min-h-svh flex-col">
      <p className="relative z-10 hidden bg-accent px-6 py-2 text-center font-medium text-white max-md:portrait:block">
        Turn your phone sideways for the best view.
      </p>
      <RouteAnnouncer />
      <GameSound />
      <AsyncView state={balance}>{() => <Outlet />}</AsyncView>
    </div>
  );
}
