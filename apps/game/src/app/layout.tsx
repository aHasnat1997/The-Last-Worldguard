import { Outlet } from "react-router";

import { RouteAnnouncer } from "@/app/route-announcer";
import { AsyncView } from "@/components/ui/async-view";
import { useAsyncData } from "@/hooks/use-async-data";
import { usePlayerStore } from "@/stores/player-store";

/**
 * Loads what every screen needs, then shows the current route.
 *
 * @returns The app's frame.
 */
export function Layout() {
  const balance = useAsyncData(usePlayerStore((state) => state.loadBalance));

  return (
    <div className="flex min-h-svh flex-col">
      <p className="relative z-10 hidden bg-blood px-6 py-2 text-center font-medium text-white max-md:portrait:block">
        Turn your phone sideways for the best view.
      </p>
      <RouteAnnouncer />
      <AsyncView state={balance}>{() => <Outlet />}</AsyncView>
    </div>
  );
}
