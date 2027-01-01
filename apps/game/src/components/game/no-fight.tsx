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
      description="Choose a planet to fight first."
      action={{ label: "Choose a planet", to: "/battle" }}
    />
  );
}
