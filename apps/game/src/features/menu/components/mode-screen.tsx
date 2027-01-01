import { useNavigate } from "react-router";

import { GameScreen } from "@/components/game/game-screen";
import { KeyHint } from "@/components/ui/key-hint";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { hasServer } from "@/lib/api/client";
import { usePlayerStore } from "@/stores/player-store";

import { ModeCard } from "./mode-card";

/** Who stands on the card for playing online. A different one takes over when the player uses the same hero. */
const RIVALS = ["timir", "aurelia"] as const;

/**
 * Lets the player choose how to play: a battle against any planet, or against
 * a friend online, which needs a server. The demo only announces it.
 *
 * @returns The screen.
 */
export function ModeScreen() {
  const navigate = useNavigate();
  const heroId = usePlayerStore((player) => player.heroId);
  const rival = heroId === RIVALS[0] ? RIVALS[1] : RIVALS[0];
  const { getItemProps } = useMenuNavigation({
    count: 2,
    orientation: "both",
    onBack: () => void navigate("/"),
  });

  return (
    <GameScreen
      title="Play"
      backdrop="home"
      dimmed
      className="px-15 pt-8 pb-7 max-md:px-8 short:pt-3 short:pb-2"
    >
      <h1 className="text-center text-banner font-extrabold uppercase short:text-title">Choose a mode</h1>
      <div className="my-6 grid flex-1 grid-cols-2 gap-10 max-md:gap-6 max-md:portrait:grid-cols-1 short:my-2">
        <ModeCard
          item={getItemProps(0)}
          title="Battle"
          description="Choose any planet and fight its guardian."
          heroId={heroId}
          to="/battle"
        />
        <ModeCard
          item={getItemProps(1)}
          title="Multiplayer"
          description={hasServer ? "Challenge a friend by email." : "Fight other players online."}
          heroId={rival}
          to={hasServer ? "/multiplayer" : undefined}
        />
      </div>
      <footer className="flex items-center gap-8">
        <KeyHint keyName="Esc" to="/">
          Back
        </KeyHint>
        <KeyHint keyName="Enter" className="max-md:hidden short:hidden">
          Select
        </KeyHint>
      </footer>
    </GameScreen>
  );
}
