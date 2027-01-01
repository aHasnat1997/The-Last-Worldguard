import { Door } from "./door";
import { PasswordForm } from "./password-form";

/**
 * Makes the first admin choose a password of their own, because the first one
 * is in the source code.
 *
 * @returns The page.
 */
export function PasswordPage() {
  return (
    <Door
      title="Choose your own password"
      description="The first password is public, so the dashboard stays closed until you change it."
    >
      <PasswordForm />
    </Door>
  );
}
