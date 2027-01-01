// import logo from "@/assets/brand/logo.webp";
import { GameScreen } from "@/components/game/game-screen";
import { KeyHint } from "@/components/ui/key-hint";
import { SlantedButton } from "@/components/ui/slanted-button";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { selectPlanetName, usePlayerStore } from "@/stores/player-store";
import { useSessionStore } from "@/stores/session-store";

import { MENU_ENTRIES, PLAY_ENTRY } from "../data/menu-entries";
import { HeroPoster } from "./hero-poster";
import { MenuLink } from "./menu-link";
import { SoundSwitches } from "./sound-switches";

/** The account comes after the row of links for the keyboard. Only players who are signed in have it. */
const ACCOUNT_AT = MENU_ENTRIES.length + 1;
/** How many of them there are. */
const SWITCH_COUNT = 2;

/** The picture's own size. Reserves the right space before it loads. */
// const LOGO = { width: 900, height: 752 } as const;

/**
 * The first screen of the game: the player's hero, and the way to everything.
 *
 * @returns The screen.
 */
export function MainMenu() {
  const { name, title } =
    HERO_SUMMARIES[usePlayerStore((state) => state.heroId)];
  const planetName = usePlayerStore(selectPlanetName);
  const accountName = useSessionStore((state) => state.account?.name);
  // The sound buttons come last, so that one step back from Play reaches them.
  const switchesAt = ACCOUNT_AT + (accountName === undefined ? 0 : 1);
  const { getItemProps } = useMenuNavigation({
    count: switchesAt + SWITCH_COUNT,
    orientation: "both",
  });

  return (
    <GameScreen title="Main menu" className="max-w-none">
      <HeroPoster />
      <h1 className="sr-only">The Last Worldguard</h1>
      {/* <h1 className="pointer-events-none absolute top-[14svh] left-12 w-[min(25vw,44svh)] max-md:left-6 max-md:portrait:top-[23svh] max-md:portrait:w-[38vw]">
        <img src={logo} alt="The Last Worldguard" {...LOGO} draggable={false} className="h-auto w-full drop-shadow-[0_0_0.75rem_var(--color-ink)]" />
      </h1> */}
      <nav
        aria-label="Main menu"
        className="flex flex-1 flex-col px-12 pt-6 pb-9 max-md:px-6 short:pt-2 short:pb-4"
      >
        <ul className="flex flex-wrap justify-center gap-x-3 max-md:gap-x-0">
          {MENU_ENTRIES.map((entry, index) => (
            // The big button comes first for the keyboard, because most players want it.
            <MenuLink
              key={entry.to}
              entry={entry}
              item={getItemProps(index + 1)}
            />
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-6">
          <section aria-label="Your hero" className="text-lift">
            <h2 className="origin-bottom-left lettering text-hero text-accent-glow short:text-name">
              {name}
            </h2>
            <p className="mt-1 text-body font-medium">{title}</p>
            <p className="text-note font-medium text-muted">
              Worldguard of {planetName}
            </p>
            {accountName !== undefined && (
              <SlantedButton
                {...getItemProps(ACCOUNT_AT)}
                variant="panel"
                to="/account"
                className="mt-2.5 px-4 py-1.5 text-note normal-case short:mt-1 short:py-0.5"
              >
                <span className="font-medium">Account:&nbsp;</span>
                {accountName}
              </SlantedButton>
            )}
          </section>
          <div className="flex items-center gap-5">
            <KeyHint keyName="Enter" className="max-md:hidden short:hidden">
              Select
            </KeyHint>
            <SoundSwitches
              musicItem={getItemProps(switchesAt)}
              effectsItem={getItemProps(switchesAt + 1)}
            />
            <SlantedButton
              {...getItemProps(0)}
              size="xl"
              to={PLAY_ENTRY.to}
              className="px-12 text-menu data-selected:[--surface:var(--color-accent-light)]"
            >
              {PLAY_ENTRY.label}
            </SlantedButton>
          </div>
        </div>
      </nav>
    </GameScreen>
  );
}
