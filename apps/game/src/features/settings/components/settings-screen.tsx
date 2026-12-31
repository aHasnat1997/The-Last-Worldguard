import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";

import { GameScreen } from "@/components/game/game-screen";
import { HeroPortrait } from "@/components/game/hero-portrait";
import { PlanetImage } from "@/components/game/planet-image";
import { KeyHint } from "@/components/ui/key-hint";
import { Tabs } from "@/components/ui/tabs";
import { getGroundPreview, GROUND_NAMES } from "@/lib/data/grounds";
import { HERO_IDS, HERO_SUMMARIES } from "@/lib/data/heroes";
import { PLANET_LOOK_IDS, PLANET_LOOKS } from "@/lib/data/planet-looks";
import { selectGround, selectPlanetLook, usePlayerStore } from "@/stores/player-store";

import { OptionGrid } from "./option-grid";
import { PlanetNameForm } from "./planet-name-form";
import { SoundPanel } from "./sound-panel";
import { WorldPreview } from "./world-preview";

const HEROES = HERO_IDS.map((id) => ({
  id,
  label: HERO_SUMMARIES[id].name,
  picture: (
    <HeroPortrait heroId={id} alt="" className="aspect-square size-auto rounded-none border-0" />
  ),
}));
const GROUNDS = GROUND_NAMES.map((id) => ({
  id,
  label: id,
  picture: <img src={getGroundPreview(id)} alt="" className="aspect-square w-full object-cover" />,
}));
const LOOKS = PLANET_LOOK_IDS.map((id) => ({
  id,
  label: PLANET_LOOKS[id].name,
  picture: <PlanetImage look={id} alt="" className="aspect-square w-full object-contain p-1" />,
}));

/**
 * Lets the player choose their hero and battleground, and the name and look of
 * their planet. A choice counts at once and is kept for the next visit.
 *
 * @returns The screen.
 */
export function SettingsScreen() {
  const navigate = useNavigate();
  const goBack = () => void navigate("/");
  const [tab, setTab] = useState("hero");
  const heroId = usePlayerStore((player) => player.heroId);
  const ground = usePlayerStore(selectGround);
  const look = usePlayerStore(selectPlanetLook);
  const chooseHero = usePlayerStore((player) => player.chooseHero);
  const chooseGround = usePlayerStore((player) => player.chooseGround);
  const choosePlanetLook = usePlayerStore((player) => player.choosePlanetLook);

  return (
    <GameScreen title="Settings" backdrop="home" dimmed>
      <div className="grid flex-1 sm:grid-cols-[2fr_3fr]">
        <WorldPreview />
        <div className="flex min-w-0 flex-col pt-7 pr-15 pb-5.5 pl-12.5 max-md:px-6 short:px-6 short:pt-3 short:pb-0">
          <h1 className="mb-2 text-banner font-extrabold uppercase short:sr-only">Settings</h1>
          <Tabs
            label="Settings"
            activeId={tab}
            onChange={setTab}
            items={[
              {
                id: "hero",
                label: "Character",
                content: (
                  <Panel text="This character fights for your planet.">
                    <OptionGrid
                      label="Characters"
                      options={HEROES}
                      chosenId={heroId}
                      onChoose={chooseHero}
                      onBack={goBack}
                    />
                  </Panel>
                ),
              },
              {
                id: "ground",
                label: "Ground",
                content: (
                  <Panel text="Round 1 is on the other planet’s ground. Round 2 is on yours.">
                    <OptionGrid
                      label="Grounds"
                      options={GROUNDS}
                      chosenId={ground}
                      onChoose={chooseGround}
                      onBack={goBack}
                    />
                  </Panel>
                ),
              },
              {
                id: "name",
                label: "Planet name",
                content: <PlanetNameForm onBack={goBack} />,
              },
              {
                id: "look",
                label: "Look",
                content: (
                  <Panel text="This is how your planet looks from space.">
                    <OptionGrid
                      label="Planet looks"
                      options={LOOKS}
                      chosenId={look}
                      onChoose={choosePlanetLook}
                      onBack={goBack}
                    />
                  </Panel>
                ),
              },
              { id: "sound", label: "Sound", content: <SoundPanel onBack={goBack} /> },
            ]}
          />
          <footer className="mt-auto flex pt-4 short:sticky short:bottom-0 short:z-10 short:-mx-4 short:bg-panel short:px-4 short:py-1">
            <KeyHint keyName="Esc" to="/">
              Back
            </KeyHint>
          </footer>
        </div>
      </div>
    </GameScreen>
  );
}

/**
 * One tab's content under a line that says what the choice does.
 *
 * @param props - The line, and the options.
 * @param props.text - What the choice changes in the game.
 * @param props.children - The options.
 * @returns The content.
 */
function Panel({ text, children }: { text: string; children: ReactNode }) {
  return (
    <>
      <p className="-mt-3 mb-4 font-medium text-muted short:-mt-5 short:mb-2">{text}</p>
      {children}
    </>
  );
}
