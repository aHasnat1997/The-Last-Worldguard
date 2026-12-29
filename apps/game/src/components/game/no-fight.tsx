import { MessageScreen } from "@/components/game/message-screen";

/**
 * Shown when someone opens the fight or result screen without having fought,
 * for example after reloading the page.
 *
 * @returns The screen.
 * @example
 * if (!challenge) return <NoFight />;
 */
export function NoFight() {
  return (
    <MessageScreen
      title="No fight yet"
      description="Accept a challenge first."
      action={{ label: "See the challenge", to: "/challenge" }}
    />
  );
}
