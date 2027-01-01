import { useQuery } from "@tanstack/react-query";

import { Shell } from "@/app/shell";
import { QueryView } from "@/components/query-view";
import { PasswordPage } from "@/features/session/password-page";
import { SignInPage } from "@/features/session/sign-in-page";
import { ApiError, renewSession, type Admin } from "@/lib/api";
import { SESSION_KEY } from "@/lib/query-client";

/**
 * Continues the session of this browser, if there is one.
 *
 * @returns Who is signed in, or null.
 */
async function resume(): Promise<Admin | null> {
  try {
    return await renewSession();
  } catch (error) {
    if (error instanceof ApiError && error.code === "no_session") return null;
    throw error;
  }
}

/**
 * Lets nobody see the dashboard who has not signed in, or who still has the
 * password that everybody can know.
 *
 * @returns The dashboard, or what comes before it.
 */
export function Gate() {
  const session = useQuery({ queryKey: SESSION_KEY, queryFn: resume, staleTime: Infinity });
  return (
    <QueryView query={session} className="h-svh">
      {(admin) => {
        if (!admin) return <SignInPage />;
        if (admin.mustChangePassword) return <PasswordPage />;
        return <Shell admin={admin} />;
      }}
    </QueryView>
  );
}
