import { useNavigate } from "react-router";

import { GameScreen } from "@/components/game/game-screen";
import { ScreenHeader } from "@/components/game/screen-header";
import { KeyHint } from "@/components/ui/key-hint";
import { SlantedButton } from "@/components/ui/slanted-button";
import { SlantedPanel } from "@/components/ui/slanted-panel";
import { StatusMessage } from "@/components/ui/status-message";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";

/** Props for {@link ComingSoon}. */
export interface ComingSoonProps {
  /** The name of the screen that is not ready yet. */
  title: string;
  /** What the player will find here later. */
  description: string;
}

/**
 * Stands in for a screen that does not exist yet.
 *
 * @param props - See {@link ComingSoonProps}.
 * @returns The screen.
 * @example
 * <ComingSoon title="Collectibles" description="Everything you collect will be shown here." />
 */
export function ComingSoon({ title, description }: ComingSoonProps) {
  const navigate = useNavigate();
  const { getItemProps } = useMenuNavigation({ count: 1, onBack: () => void navigate("/") });

  return (
    <GameScreen
      title={title}
      backdrop="space"
      dimmed
      className="px-15 pt-11 pb-7 max-md:px-6 short:pt-4 short:pb-2"
    >
      <ScreenHeader title={title} />
      <SlantedPanel className="m-auto w-full max-w-160">
        <StatusMessage title="Coming soon" description={description}>
          <SlantedButton {...getItemProps(0)} to="/planet">
            My planet
          </SlantedButton>
        </StatusMessage>
      </SlantedPanel>
      <KeyHint keyName="Esc" to="/" className="self-start">
        Back
      </KeyHint>
    </GameScreen>
  );
}
