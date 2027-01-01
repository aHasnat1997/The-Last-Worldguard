import type { ReactNode } from "react";

import logo from "@/assets/brand/logo.webp";
import { GameScreen } from "@/components/game/game-screen";
import { Action } from "@/components/ui/action";

/** The picture's own size. Reserves the right space before it loads. */
const LOGO = { width: 900, height: 752 } as const;

/** Props for {@link DoorScreen}. */
export interface DoorScreenProps {
  /** The heading and the browser tab title. */
  title: string;
  /** The form. */
  children: ReactNode;
  /** Leads to the other way in. */
  other: {
    /** Who it is for, such as "New here?". */
    question: string;
    /** What it does. */
    label: string;
    /** The route to open. */
    to: string;
  };
}

/**
 * The first screen before anybody is signed in: the game's logo and one form.
 *
 * @param props - See {@link DoorScreenProps}.
 * @returns The screen.
 */
export function DoorScreen({ title, children, other }: DoorScreenProps) {
  return (
    <GameScreen
      title={title}
      backdrop="space"
      dimmed
      className="items-center justify-center gap-16 px-12 py-6 sm:flex-row max-md:gap-8 max-md:px-6 short:py-3"
    >
      <img
        src={logo}
        alt="The Last Worldguard"
        {...LOGO}
        draggable={false}
        className="h-auto w-[min(38vw,70svh)] max-sm:w-[min(60vw,30svh)]"
      />
      <section className="w-full max-w-125 bg-panel/90 px-7.5 py-6 short:px-5 short:py-3">
        <h1 className="mb-4 text-banner font-extrabold uppercase short:mb-1 short:text-title">
          {title}
        </h1>
        {children}
        <p className="mt-4 text-body font-medium text-muted short:mt-1">
          {other.question}{" "}
          <Action
            to={other.to}
            className="touch-target inline-flex items-center font-extrabold text-brass-light underline underline-offset-4 transition-colors hover:text-white"
          >
            {other.label}
          </Action>
        </p>
      </section>
    </GameScreen>
  );
}
