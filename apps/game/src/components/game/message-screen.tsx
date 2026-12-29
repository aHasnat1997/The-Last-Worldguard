import { useNavigate } from "react-router";

import { GameScreen } from "@/components/game/game-screen";
import { SlantedButton } from "@/components/ui/slanted-button";
import { StatusMessage } from "@/components/ui/status-message";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";

/** Props for {@link MessageScreen}. */
export interface MessageScreenProps {
  /** What happened. Also the tab title. */
  title: string;
  /** What the player can do. */
  description: string;
  /** Where the button leads. */
  action?: {
    /** The text on the button. */
    label: string;
    /** The route to open. */
    to: string;
  };
}

/**
 * A full screen that explains why there is nothing else to show, with one way
 * forward. Esc returns to the main menu.
 *
 * @param props - See {@link MessageScreenProps}.
 * @returns The screen.
 * @example
 * <MessageScreen title="Lost in space" description="There is no planet at this address." />
 */
export function MessageScreen({
  title,
  description,
  action = { label: "Main menu", to: "/" },
}: MessageScreenProps) {
  const navigate = useNavigate();
  const { getItemProps } = useMenuNavigation({ count: 1, onBack: () => void navigate("/") });

  return (
    <GameScreen title={title} backdrop="space" dimmed>
      <StatusMessage title={title} titleAs="h1" description={description}>
        <SlantedButton {...getItemProps(0)} to={action.to}>
          {action.label}
        </SlantedButton>
      </StatusMessage>
    </GameScreen>
  );
}
