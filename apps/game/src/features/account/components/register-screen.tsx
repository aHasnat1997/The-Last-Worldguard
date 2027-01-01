import { TextField } from "@/components/ui/text-field";
import { useSubmit } from "@/hooks/use-submit";
import { useSessionStore } from "@/stores/session-store";

import { NameField, NewPasswordField } from "./account-fields";
import { AccountForm } from "./account-form";
import { DoorScreen } from "./door-screen";

/**
 * Lets a new player create an account. They are signed in right away.
 *
 * @returns The screen.
 */
export function RegisterScreen() {
  const register = useSessionStore((state) => state.register);
  const submission = useSubmit((read) =>
    register({ email: read("email"), name: read("name"), password: read("password") }),
  );

  return (
    <DoorScreen
      title="Create an account"
      other={{ question: "Been here before?", label: "Sign in", to: "/login" }}
    >
      <AccountForm submission={submission} submitLabel="Join the galaxy">
        <NameField />
        <TextField label="Email" name="email" type="email" autoComplete="email" required />
        <NewPasswordField label="Password" name="password" />
      </AccountForm>
    </DoorScreen>
  );
}
