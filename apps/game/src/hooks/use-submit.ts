import { useState, type SubmitEvent } from "react";

import { ApiError } from "@/lib/api/client";

/** What {@link useSubmit} returns. */
export interface Submission {
  /** Whether the server is being asked. */
  isBusy: boolean;
  /** Why it did not work, for the player to read. */
  error: string | null;
  /** Whether the last attempt worked. */
  isDone: boolean;
  /** Handles the form's submit event. */
  submit: (event: SubmitEvent<HTMLFormElement>) => void;
}

type Status = "idle" | "busy" | "done";

/**
 * Sends a form to the server: one attempt at a time, with an error the player
 * can read. The fields are emptied only when `resets` is set, so nobody has to
 * type everything again after a mistake.
 *
 * @param action - Sends the values. Gets a function that reads a field by its name.
 * @param resets - Whether to empty the fields after it worked.
 * @returns State and the submit handler.
 * @example
 * const { submit, error } = useSubmit((read) => signIn({ email: read("email") }));
 * <form onSubmit={submit}>...</form>
 */
export function useSubmit(
  action: (read: (field: string) => string) => Promise<void>,
  resets = false,
): Submission {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const run = async (form: HTMLFormElement) => {
    const values = new FormData(form);
    setStatus("busy");
    setError(null);
    try {
      await action((field) => {
        const value = values.get(field);
        return typeof value === "string" ? value : "";
      });
      if (resets) form.reset();
      setStatus("done");
    } catch (reason) {
      setError(
        reason instanceof ApiError
          ? reason.message
          : "The galaxy did not answer. Check your connection and try again.",
      );
      setStatus("idle");
    }
  };

  return {
    isBusy: status === "busy",
    isDone: status === "done",
    error,
    submit: (event) => {
      event.preventDefault();
      if (status !== "busy") void run(event.currentTarget);
    },
  };
}
