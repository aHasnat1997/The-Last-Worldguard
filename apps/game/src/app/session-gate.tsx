import { Navigate, Outlet, useLocation } from "react-router";

import { useSessionStore } from "@/stores/session-store";

/** Screens for players who are not signed in yet. */
const DOORS: readonly string[] = ["/login", "/register"];

/**
 * Shows the current route, or leads to the one that fits: signing in comes
 * before everything else.
 *
 * @returns The route or a redirect.
 */
export function SessionGate() {
  const { pathname } = useLocation();
  const isSignedIn = useSessionStore((state) => state.account !== null);

  const isAtDoor = DOORS.includes(pathname);
  if (!isSignedIn && !isAtDoor) return <Navigate to="/login" replace />;
  if (isSignedIn && isAtDoor) return <Navigate to="/" replace />;
  return <Outlet />;
}
