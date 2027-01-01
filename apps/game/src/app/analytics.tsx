import { useEffect } from "react";

import { startAnalytics } from "@/lib/analytics";

/**
 * Starts counting visitors, if an admin has connected PostHog.
 *
 * @returns Nothing to see.
 */
export function Analytics() {
  useEffect(() => {
    // The game works just as well without it, for example behind an ad blocker.
    startAnalytics().catch(() => undefined);
  }, []);
  return null;
}
