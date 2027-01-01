import { TextField } from "@/components/ui/text-field";
import { useSubmit } from "@/hooks/use-submit";
import { useSessionStore } from "@/stores/session-store";

import { NewPasswordField } from "./account-fields";
import { AccountForm } from "./account-form";

/**
 * Lets the player change their password.
 *
 * @param props - The account.
 * @param props.email - Tells password managers which password this is.
 * @returns The form.
 */
export function PasswordForm({ email }: { email: string }) {
  const changePassword = useSessionStore((state) => state.changePassword);
  const submission = useSubmit((read) => changePassword(read("current"), read("next")), true);

  return (
    <AccountForm
      submission={submission}
      submitLabel="Change password"
      doneMessage="Your password is changed. All other devices are signed out."
    >
      <input type="text" name="email" autoComplete="username" value={email} readOnly hidden />
      <TextField
        label="Current password"
        name="current"
        type="password"
        autoComplete="current-password"
        required
      />
      <NewPasswordField label="New password" name="next" />
    </AccountForm>
  );
}
