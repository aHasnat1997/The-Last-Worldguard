import { useState } from "react";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TextField } from "@/components/ui/text-field";
import { useSubmit } from "@/hooks/use-submit";
import { useSessionStore } from "@/stores/session-store";

import { AccountForm } from "./account-form";

/**
 * Signs out, or deletes the account after the password and one more question.
 *
 * @param props - The account.
 * @param props.email - The address it belongs to.
 * @returns The panel.
 */
export function LeavePanel({ email }: { email: string }) {
  const signOut = useSessionStore((state) => state.signOut);
  const deleteAccount = useSessionStore((state) => state.deleteAccount);
  // Answers the question of the dialog. Null while it is closed.
  const [answer, setAnswer] = useState<((agrees: boolean) => void) | null>(null);
  const ask = () =>
    new Promise<boolean>((resolve) => {
      setAnswer(() => resolve);
    });
  const decide = (agrees: boolean) => {
    answer?.(agrees);
    setAnswer(null);
  };

  const leaving = useSubmit(signOut);
  const deleting = useSubmit(async (read) => {
    if (await ask()) await deleteAccount(read("password"));
  });

  return (
    <div className="flex flex-col gap-6 short:gap-3">
      <AccountForm submission={leaving} submitLabel="Sign out">
        <p className="font-medium wrap-anywhere text-muted">You are signed in as {email}.</p>
      </AccountForm>
      <section className="border-t-2 border-steel pt-4">
        <h2 className="text-heading font-extrabold uppercase">Delete account</h2>
        <p className="mb-3 font-medium text-muted">
          Your planet, your avatar and all progress will be gone for good.
        </p>
        <AccountForm submission={deleting} submitLabel="Delete account">
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </AccountForm>
      </section>
      <ConfirmDialog
        open={answer !== null}
        title="Delete your account?"
        description="Everything you own and have reached is deleted. Nobody can bring it back."
        confirmLabel="Delete for good"
        onConfirm={() => decide(true)}
        onCancel={() => decide(false)}
      />
    </div>
  );
}
