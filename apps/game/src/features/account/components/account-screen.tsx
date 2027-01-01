import { useState } from "react";
import { useNavigate } from "react-router";

import { GameScreen } from "@/components/game/game-screen";
import { HeroShowcase } from "@/components/game/hero-showcase";
import { KeyHint } from "@/components/ui/key-hint";
import { Tabs } from "@/components/ui/tabs";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { selectPlanetName, usePlayerStore } from "@/stores/player-store";
import { useSessionStore } from "@/stores/session-store";

import { LeavePanel } from "./leave-panel";
import { NameForm } from "./name-form";
import { PasswordForm } from "./password-form";
import { ProfilePanel } from "./profile-panel";

/**
 * The player's profile, and everything they can change about their account.
 *
 * @returns The screen, or nothing in the moment of signing out.
 */
export function AccountScreen() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("profile");
  const account = useSessionStore((state) => state.account);
  const heroId = usePlayerStore((state) => state.heroId);
  const planetName = usePlayerStore(selectPlanetName);
  useMenuNavigation({ count: 0, onBack: () => void navigate("/") });

  if (!account) return null;
  return (
    <GameScreen title="Account" backdrop="home" dimmed>
      <div className="grid flex-1 sm:grid-cols-[2fr_3fr]">
        <HeroShowcase
          heroId={heroId}
          title={account.name}
          titleAs="p"
          caption={`Worldguard of ${planetName}`}
        />
        <div className="flex min-w-0 flex-col pt-7 pr-15 pb-5.5 pl-12.5 max-md:px-6 short:px-6 short:pt-3 short:pb-0">
          <h1 className="mb-2 text-banner font-extrabold uppercase short:sr-only">Account</h1>
          <Tabs
            label="Account"
            activeId={tab}
            onChange={setTab}
            items={[
              { id: "profile", label: "Profile", content: <ProfilePanel /> },
              { id: "name", label: "Name", content: <NameForm name={account.name} /> },
              { id: "password", label: "Password", content: <PasswordForm email={account.email} /> },
              { id: "leave", label: "Sign out", content: <LeavePanel email={account.email} /> },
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
