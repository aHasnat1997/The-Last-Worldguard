import logo from "@/assets/brand/logo.webp";
import { GameScreen } from "@/components/game/game-screen";
import { KeyHint } from "@/components/ui/key-hint";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";

import { MAIN_ENTRIES, SUPPORT_ENTRIES } from "../data/menu-entries";
import { HeroLineup } from "./hero-lineup";
import { MenuLink } from "./menu-link";

/** The logo file's own size. Reserves the right space before it loads. */
const LOGO = { width: 1520, height: 421 } as const;

/**
 * The first screen of the game.
 *
 * @returns The screen.
 */
export function MainMenu() {
  const { getItemProps } = useMenuNavigation({
    count: MAIN_ENTRIES.length + SUPPORT_ENTRIES.length,
  });

  return (
    <GameScreen title="Main menu" backdrop="space" className="relative isolate flex-row">
      <HeroLineup />
      <nav
        aria-label="Main menu"
        className="relative isolate flex w-85 shrink-0 flex-col pt-29.5 pb-9 pl-16.5 before:absolute before:-inset-y-5 before:right-0 before:left-10 before:-z-10 before:-skew-x-5 before:border-r-6 before:border-blood before:bg-panel max-sm:w-full short:pt-4 short:pb-3"
      >
        {/* The fixed height keeps the entries below from jumping when none here is selected. */}
        <ul className="flex min-h-78.5 flex-col gap-1.5">
          {MAIN_ENTRIES.map((entry, index) => (
            <MenuLink
              key={entry.to}
              entry={entry}
              item={getItemProps(index)}
              className="text-menu data-selected:mb-2 data-selected:pt-0.5 data-selected:pr-8.5 data-selected:pb-1 data-selected:text-menu-selected"
            />
          ))}
        </ul>
        <ul className="mt-6 -ml-4 flex flex-col gap-0.5 short:mt-0 short:-ml-8 short:flex-row short:gap-0">
          {SUPPORT_ENTRIES.map((entry, index) => (
            <MenuLink
              key={entry.to}
              entry={entry}
              item={getItemProps(MAIN_ENTRIES.length + index)}
              className="text-body text-muted"
            />
          ))}
        </ul>
        <KeyHint keyName="Enter" className="mt-auto pt-3 short:hidden">
          Select
        </KeyHint>
      </nav>
      <h1 className="mt-auto ml-auto w-207 pr-17 pb-9 max-sm:hidden short:w-130 short:pr-6 short:pb-4">
        <img src={logo} alt="The Last Worldguard" {...LOGO} className="h-auto w-full" />
      </h1>
    </GameScreen>
  );
}
