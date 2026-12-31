import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";

import { GameScreen } from "@/components/game/game-screen";
import { ScreenHeader } from "@/components/game/screen-header";
import { KeyHint } from "@/components/ui/key-hint";
import { SlantedPanel } from "@/components/ui/slanted-panel";
import { Tabs } from "@/components/ui/tabs";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { HERO_IDS, HERO_SUMMARIES } from "@/lib/data/heroes";

import { getPowerInstructions, TECHNIQUES } from "../data/instructions";
import { ControlsGuide } from "./controls-guide";
import { InstructionList } from "./instruction-list";

/**
 * Explains the controls, the moves every hero has, and each hero's powers.
 *
 * @returns The screen.
 */
export function HowToFightScreen() {
  const navigate = useNavigate();
  const [heroId, setHeroId] = useState<string>(HERO_IDS[0] ?? "");
  useMenuNavigation({ count: 0, onBack: () => void navigate("/") });

  return (
    <GameScreen
      title="How to fight"
      backdrop="space"
      dimmed
      className="px-15 pt-6 pb-4 max-md:px-6 short:pt-4 short:pb-2"
    >
      <ScreenHeader title="How to fight" subtitle="Win two rounds to win the fight" />
      <div className="my-2.5 grid gap-4 sm:grid-cols-[1.35fr_1fr]">
        <SlantedPanel className="px-9 py-3 max-md:px-6 sm:col-span-2">
          <ControlsGuide />
        </SlantedPanel>
        <Section title="Powers">
          <Tabs
            label="Hero"
            isDense
            activeId={heroId}
            onChange={setHeroId}
            items={HERO_IDS.map((id) => ({
              id,
              label: HERO_SUMMARIES[id].name,
              content: <InstructionList items={getPowerInstructions(id)} />,
            }))}
          />
          <p className="mt-2 text-caption text-muted">
            Hitting, guarding and getting hit all fill your power for the super.
          </p>
        </Section>
        <Section title="Moves">
          <InstructionList items={TECHNIQUES} />
          <p className="mt-2 text-caption text-muted">
            Forward is towards your opponent, back is away from them.
          </p>
        </Section>
      </div>
      <KeyHint keyName="Esc" to="/" className="mt-auto self-start">
        Back
      </KeyHint>
    </GameScreen>
  );
}

/**
 * A titled panel.
 *
 * @param props - The component's props.
 * @param props.title - The heading.
 * @param props.children - The content.
 * @returns The panel.
 */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SlantedPanel className="px-9 py-3 max-md:px-6">
      <section aria-label={title}>
        <h2 className="mb-1 text-title font-extrabold uppercase">{title}</h2>
        {children}
      </section>
    </SlantedPanel>
  );
}
