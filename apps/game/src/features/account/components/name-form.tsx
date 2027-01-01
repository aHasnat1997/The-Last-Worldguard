import { useSubmit } from "@/hooks/use-submit";
import { useSessionStore } from "@/stores/session-store";

import { NameField } from "./account-fields";
import { AccountForm } from "./account-form";

/**
 * Lets the player change the name others see.
 *
 * @param props - The account.
 * @param props.name - The current name.
 * @returns The form.
 */
export function NameForm({ name }: { name: string }) {
  const rename = useSessionStore((state) => state.rename);
  const submission = useSubmit((read) => rename(read("name")));

  return (
    <AccountForm
      submission={submission}
      submitLabel="Save name"
      doneMessage={`You are now called ${name}.`}
    >
      <NameField defaultValue={name} />
    </AccountForm>
  );
}
