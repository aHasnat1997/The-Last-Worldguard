import { createBrowserRouter } from "react-router";

import { Layout } from "@/app/layout";
import { ComingSoon } from "@/components/game/coming-soon";
import { MessageScreen } from "@/components/game/message-screen";
import { AccountScreen, LoginScreen, RegisterScreen } from "@/features/account";
import { AvatarScreen } from "@/features/avatar";
import { BattleScreen, VersusScreen } from "@/features/battle";
import { FightScreen, HowToFightScreen } from "@/features/fight";
import { HeroScreen } from "@/features/heroes";
import { MainMenu, ModeScreen } from "@/features/menu";
import { MultiplayerScreen } from "@/features/multiplayer";
import { PlanetScreen } from "@/features/planet";
import { ResultScreen } from "@/features/result";
import { SettingsScreen } from "@/features/settings";

/** Every screen and its address. */
export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: (
      <MessageScreen title="Something broke" description="Go back to the main menu and try again." />
    ),
    children: [
      { path: "login", element: <LoginScreen /> },
      { path: "register", element: <RegisterScreen /> },
      { path: "account", element: <AccountScreen /> },
      { index: true, element: <MainMenu /> },
      { path: "planet", element: <PlanetScreen /> },
      { path: "avatar", element: <AvatarScreen /> },
      { path: "play", element: <ModeScreen /> },
      { path: "multiplayer", element: <MultiplayerScreen /> },
      { path: "battle", element: <BattleScreen /> },
      { path: "battle/:heroId", element: <VersusScreen /> },
      { path: "fight", element: <FightScreen /> },
      { path: "result", element: <ResultScreen /> },
      { path: "heroes/:heroId", element: <HeroScreen /> },
      {
        path: "ranking",
        element: (
          <ComingSoon
            title="Galaxy ranking"
            description="The strongest planets in the galaxy will be listed here."
          />
        ),
      },
      {
        path: "collectibles",
        element: (
          <ComingSoon
            title="Collectibles"
            description="Everything you collect will be shown here."
          />
        ),
      },
      { path: "how-to-fight", element: <HowToFightScreen /> },
      { path: "settings", element: <SettingsScreen /> },
      {
        path: "*",
        element: (
          <MessageScreen title="Lost in space" description="There is no planet at this address." />
        ),
      },
    ],
  },
]);
