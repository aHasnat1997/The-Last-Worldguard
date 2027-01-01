import { QueryClient } from "@tanstack/react-query";

import { ApiError, onSessionEnd } from "@/lib/api";

/** Where the admin who is signed in is kept. Null means nobody. */
export const SESSION_KEY = ["session"] as const;

/** Keeps the answers of the server. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // A refusal stays one. Only a lost connection is worth another try.
      retry: (count, error) => !(error instanceof ApiError) && count < 2,
      staleTime: 2000,
    },
  },
});

/** Forgets everything the last admin has seen, and shows the sign-in page. */
export function endSession(): void {
  queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== SESSION_KEY[0] });
  queryClient.setQueryData(SESSION_KEY, null);
}

onSessionEnd(endSession);
