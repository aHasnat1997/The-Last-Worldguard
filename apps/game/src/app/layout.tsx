import { useLayoutEffect } from "react";

import { Analytics } from "@/app/analytics";
import { BlockedDialog } from "@/app/blocked-dialog";
import { EarlyLoader } from "@/app/early-loader";
import { GameSound } from "@/app/game-sound";
import { OnlineHost } from "@/app/online-host";
import { RouteAnnouncer } from "@/app/route-announcer";
import { SessionGate } from "@/app/session-gate";
import { AsyncView } from "@/components/ui/async-view";
import { useAsyncData } from "@/hooks/use-async-data";
import { usePlayerStore } from "@/stores/player-store";
import { useSessionStore } from "@/stores/session-store";

/**
 * Loads what every screen needs, such as who is signed in, then shows the current route. The interface
 * takes the colors of the player's hero.
 *
 * @returns The app's frame.
 */
export function Layout() {
  const resume = useSessionStore((state) => state.resume);
  const start = useAsyncData(resume);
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
      <EarlyLoader />
      <OnlineHost />
      <BlockedDialog />
      <Analytics />
      <AsyncView state={start}>{() => <SessionGate />}</AsyncView>
    </div>
  );
}
