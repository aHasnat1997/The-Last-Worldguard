import type { ReactNode } from "react";

import { SlantedButton } from "@/components/ui/slanted-button";
import type { Submission } from "@/hooks/use-submit";

/** Props for {@link AccountForm}. */
export interface AccountFormProps {
  /** The result of `useSubmit`. */
  submission: Submission;
  /** Names the action on the button. */
  submitLabel: string;
  /** Confirms that it worked. Leave it out when another screen opens then. */
  doneMessage?: string;
  /** The fields. */
  children: ReactNode;
}

/**
 * The frame of every form here: fields, one button, and what came of it.
 *
 * @param props - See {@link AccountFormProps}.
 * @returns The form.
 */
export function AccountForm({ submission, submitLabel, doneMessage, children }: AccountFormProps) {
  const { submit, isBusy, isDone, error } = submission;
  return (
    <form onSubmit={submit} className="flex flex-col items-start gap-4 short:gap-2">
      {children}
      {/* Always there, because a screen reader only notices changes of an element it knows. */}
      <p role="alert" className="text-body font-medium text-brass-light empty:hidden">
        {error}
      </p>
      <SlantedButton type="submit" size="lg">
        {isBusy ? "One moment..." : submitLabel}
      </SlantedButton>
      <p role="status" className="text-body font-medium text-brass-light empty:hidden">
        {isDone ? doneMessage : null}
      </p>
    </form>
  );
}
