import { useQuery } from "@tanstack/react-query";

import { Page } from "@/components/page";
import { QueryView } from "@/components/query-view";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PasswordForm } from "@/features/session/password-form";
import { send } from "@/lib/api";

import { POSTHOG_KEY, PostHogForm, type PostHogSettings } from "./posthog-form";

/**
 * Changes how the platform works.
 *
 * @returns The page.
 */
export function SettingsPage() {
  const settings = useQuery({
    queryKey: POSTHOG_KEY,
    queryFn: () => send<PostHogSettings>("GET", "/settings/analytics"),
  });
  return (
    <Page title="Settings">
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>PostHog</CardTitle>
            <CardDescription>
              Counts visitors, pages and battles of the game. Names, emails and what players type are never sent.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <QueryView query={settings}>{(data) => <PostHogForm settings={data} />}</QueryView>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Password</CardTitle>
            <CardDescription>Signs out all your other devices.</CardDescription>
          </CardHeader>
          <CardContent>
            <PasswordForm />
          </CardContent>
        </Card>
      </div>
    </Page>
  );
}
