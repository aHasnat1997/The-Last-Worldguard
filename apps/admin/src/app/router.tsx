import { createBrowserRouter, Link } from "react-router";

import { Gate } from "@/app/gate";
import { Page } from "@/components/page";
import { AnalyticsPage } from "@/features/analytics/analytics-page";
import { AuditPage } from "@/features/audit/audit-page";
import { BattlesPage } from "@/features/battles/battles-page";
import { OverviewPage } from "@/features/overview/overview-page";
import { PlayerPage } from "@/features/players/player-page";
import { PlayersPage } from "@/features/players/players-page";
import { SettingsPage } from "@/features/settings/settings-page";

/** Every page and its address. */
export const router = createBrowserRouter([
  {
    element: <Gate />,
    errorElement: (
      <Page title="Something broke">
        <p>Reload the page and try again.</p>
      </Page>
    ),
    children: [
      { index: true, element: <OverviewPage /> },
      { path: "analytics", element: <AnalyticsPage /> },
      { path: "players", element: <PlayersPage /> },
      { path: "players/:id", element: <PlayerPage /> },
      { path: "battles", element: <BattlesPage /> },
      { path: "audit", element: <AuditPage /> },
      { path: "settings", element: <SettingsPage /> },
      {
        path: "*",
        element: (
          <Page title="Not found" description="There is no page at this address.">
            <Link to="/" className="underline underline-offset-4">
              Go to the overview
            </Link>
          </Page>
        ),
      },
    ],
  },
]);
