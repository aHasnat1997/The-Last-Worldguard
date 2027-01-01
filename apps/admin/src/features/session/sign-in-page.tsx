import { useMutation, useQueryClient } from "@tanstack/react-query";

import { FormError } from "@/components/form-error";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/api";
import { SESSION_KEY } from "@/lib/query-client";
import { readForm } from "@/lib/read-form";

import { Door } from "./door";

/**
 * Lets an admin sign in.
 *
 * @returns The page.
 */
export function SignInPage() {
  const client = useQueryClient();
  const { mutate, isPending, error } = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => signIn(email, password),
    onSuccess: (admin) => client.setQueryData(SESSION_KEY, admin),
  });
  return (
    <Door title="Sign in" description="Only for admins of The Last Worldguard.">
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const read = readForm(event.currentTarget);
          mutate({ email: read("email"), password: read("password") });
        }}
      >
        <FormField label="Email" name="email" type="email" autoComplete="username" required />
        <FormField label="Password" name="password" type="password" autoComplete="current-password" required />
        <FormError error={error} />
        <Button type="submit" disabled={isPending}>
          {isPending ? "One moment..." : "Sign in"}
        </Button>
      </form>
    </Door>
  );
}
