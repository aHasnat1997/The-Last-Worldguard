import { useNavigate } from "react-router";

import { GameScreen } from "@/components/game/game-screen";
import { HeroShowcase } from "@/components/game/hero-showcase";
import { KeyHint } from "@/components/ui/key-hint";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { selectPlanetName, usePlayerStore } from "@/stores/player-store";
import { useOnlineStore } from "@/stores/online-store";

import { ChallengeForm } from "./challenge-form";
import { WaitingPanel } from "./waiting-panel";

/**
 * Lets the player challenge somebody by their email and wait for the answer.
 *
 * @returns The screen.
 */
export function MultiplayerScreen() {
  const navigate = useNavigate();
  const heroId = usePlayerStore((state) => state.heroId);
  const planetName = usePlayerStore(selectPlanetName);
  const invitedEmail = useOnlineStore((state) => state.invitedEmail);
  const notice = useOnlineStore((state) => state.notice);
  useMenuNavigation({ count: 0, onBack: () => void navigate("/play") });

  return (
    <GameScreen title="Multiplayer" backdrop="home" dimmed>
      <div className="grid flex-1 sm:grid-cols-[2fr_3fr]">
        <HeroShowcase heroId={heroId} titleAs="p" caption={`Fights for ${planetName}`} />
        <div className="flex min-w-0 flex-col pt-7 pr-15 pb-5.5 pl-12.5 max-md:px-6 short:px-6 short:pt-3 short:pb-1">
          <h1 className="text-banner font-extrabold uppercase short:text-title">Multiplayer</h1>
          <p className="mt-1 max-w-140 font-medium text-muted short:mb-2 mb-6">
            Challenge a friend who is playing right now. Nobody loses resources, but like every
            match it makes your people hungry and tired.
          </p>
          {invitedEmail === null ? <ChallengeForm /> : <WaitingPanel email={invitedEmail} />}
          <p role="status" className="mt-4 min-h-8 max-w-140 text-body font-medium text-brass-light">
            {notice}
          </p>
          <footer className="mt-auto flex pt-4 short:pt-1">
            <KeyHint keyName="Esc" to="/play">
              Back
            </KeyHint>
          </footer>
        </div>
      </div>
    </GameScreen>
  );
}
