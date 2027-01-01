import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { FormError } from "@/components/form-error";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { changePassword } from "@/lib/api";
import { SESSION_KEY } from "@/lib/query-client";
import { readForm } from "@/lib/read-form";

/** The server has the same rule. */
const MIN_PASSWORD = 8;

/**
 * Changes the password of the admin.
 *
 * @returns The form.
 */
export function PasswordForm() {
  const client = useQueryClient();
  const [isDifferent, setIsDifferent] = useState(false);
  const { mutate, isPending, error } = useMutation({
    mutationFn: ({ current, next }: { current: string; next: string }) => changePassword(current, next),
    onSuccess: (admin) => {
      toast.success("The password is changed. All other devices are signed out.");
      client.setQueryData(SESSION_KEY, admin);
    },
  });
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const read = readForm(form);
        const next = read("next");
        const isWrong = next !== read("again");
        setIsDifferent(isWrong);
        if (!isWrong) mutate({ current: read("current"), next }, { onSuccess: () => form.reset() });
      }}
    >
      <FormField label="Current password" name="current" type="password" autoComplete="current-password" required />
      <FormField
        label="New password"
        name="next"
        type="password"
        autoComplete="new-password"
        minLength={MIN_PASSWORD}
        hint="At least 8 characters."
        required
      />
      <FormField label="New password again" name="again" type="password" autoComplete="new-password" required />
      <FormError error={error} />
      <p role="alert" className="text-sm text-destructive empty:hidden">
        {isDifferent ? "The new passwords are not the same." : null}
      </p>
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "One moment..." : "Change password"}
      </Button>
    </form>
  );
}
