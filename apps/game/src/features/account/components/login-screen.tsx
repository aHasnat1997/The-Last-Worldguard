import { TextField } from "@/components/ui/text-field";
import { useSubmit } from "@/hooks/use-submit";
import { useSessionStore } from "@/stores/session-store";

import { AccountForm } from "./account-form";
import { DoorScreen } from "./door-screen";

/**
 * Lets a player sign in. The main menu opens by itself afterwards.
 *
 * @returns The screen.
 */
export function LoginScreen() {
  const signIn = useSessionStore((state) => state.signIn);
  const submission = useSubmit((read) =>
    signIn({ email: read("email"), password: read("password") }),
  );

  return (
    <DoorScreen
      title="Sign in"
      other={{ question: "New here?", label: "Create an account", to: "/register" }}
    >
      <AccountForm submission={submission} submitLabel="Sign in">
        <TextField label="Email" name="email" type="email" autoComplete="email" required />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </AccountForm>
    </DoorScreen>
  );
}
