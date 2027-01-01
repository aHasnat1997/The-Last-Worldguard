import { useEffect, useState } from "react";

import { SlantedButton } from "@/components/ui/slanted-button";
import { TextField } from "@/components/ui/text-field";
import { useOnlineStore } from "@/stores/online-store";
import { selectFightBlock, usePlayerStore } from "@/stores/player-store";

/** Connecting usually takes less than a second. After this many milliseconds something is wrong. */
const PATIENCE = 4000;

/**
 * Tells why nobody can be challenged right now.
 *
 * @param isConnected - Whether the server can be reached.
 * @returns The reason, or undefined when everything works.
 */
function useConnectionProblem(isConnected: boolean): string | undefined {
  const [isLate, setIsLate] = useState(false);
  useEffect(() => {
    if (isConnected) return;
    const timer = setTimeout(() => setIsLate(true), PATIENCE);
    return () => {
      clearTimeout(timer);
      setIsLate(false);
    };
  }, [isConnected]);

  if (isConnected) return undefined;
  return isLate ? "The server does not answer. Trying again..." : "Connecting to the galaxy...";
}

/**
 * Asks for the email of the player to challenge.
 *
 * @returns The form.
 */
export function ChallengeForm() {
  const isConnected = useOnlineStore((state) => state.isConnected);
  const invite = useOnlineStore((state) => state.invite);
  const fightBlock = usePlayerStore(selectFightBlock);
  const problem = useConnectionProblem(isConnected) ?? fightBlock;
  const [email, setEmail] = useState("");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (problem === undefined) void invite(email.trim());
      }}
      className="flex flex-col items-start gap-5 short:gap-2"
    >
      <TextField
        label="Your friend’s email"
        type="email"
        name="email"
        autoComplete="off"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        hint="The one they sign in with."
        required
      />
      <SlantedButton
        type="submit"
        size="lg"
        disabledReason={problem}
      >
        Send challenge
      </SlantedButton>
    </form>
  );
}
