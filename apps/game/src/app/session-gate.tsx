import { Navigate, Outlet, useLocation } from "react-router";

import { hasServer } from "@/lib/api/client";
import { useSessionStore } from "@/stores/session-store";

/** Screens for players who are not signed in yet. */
const DOORS: readonly string[] = ["/login", "/register"];
/** Screens that make no sense without a server. */
const ACCOUNT_PAGES: readonly string[] = [...DOORS, "/account"];

/**
 * Shows the current route, or leads to the one that fits: signing in comes
 * before everything else. The demo has no accounts, so it lets everybody in.
 *
 * @returns The route or a redirect.
 */
export function SessionGate() {
  const { pathname } = useLocation();
  const isSignedIn = useSessionStore((state) => state.account !== null);

  if (!hasServer) return ACCOUNT_PAGES.includes(pathname) ? <Navigate to="/" replace /> : <Outlet />;
  const isAtDoor = DOORS.includes(pathname);
  if (!isSignedIn && !isAtDoor) return <Navigate to="/login" replace />;
  if (isSignedIn && isAtDoor) return <Navigate to="/" replace />;
  return <Outlet />;
}
