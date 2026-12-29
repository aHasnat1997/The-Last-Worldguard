import { createBrowserRouter } from "react-router";

import { Layout } from "@/app/layout";
import { ComingSoon } from "@/components/game/coming-soon";
import { MessageScreen } from "@/components/game/message-screen";
import { AvatarScreen } from "@/features/avatar";
import { ChallengeScreen } from "@/features/challenge";
import { FightScreen } from "@/features/fight";
import { HeroScreen } from "@/features/heroes";
import { MainMenu } from "@/features/menu";
import { PlanetScreen } from "@/features/planet";
import { ResultScreen } from "@/features/result";

/** Every screen and its address. */
export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: (
      <MessageScreen title="Something broke" description="Go back to the main menu and try again." />
    ),
    children: [
      { index: true, element: <MainMenu /> },
      { path: "planet", element: <PlanetScreen /> },
      { path: "avatar", element: <AvatarScreen /> },
      { path: "challenge", element: <ChallengeScreen /> },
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
      {
        path: "how-to-fight",
        element: (
          <ComingSoon
            title="How to fight"
            description="The controls and moves will be explained here."
          />
        ),
      },
      {
        path: "settings",
        element: (
          <ComingSoon
            title="Settings"
            description="Sound, controls and display options will be here."
          />
        ),
      },
      {
        path: "*",
        element: (
          <MessageScreen title="Lost in space" description="There is no planet at this address." />
        ),
      },
    ],
  },
]);
