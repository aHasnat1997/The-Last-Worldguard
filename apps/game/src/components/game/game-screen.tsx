import type { ReactNode } from "react";

import space from "@/assets/backgrounds/space.webp";
import zarokBattleground from "@/assets/backgrounds/zarok-battleground.webp";
import { cn } from "@/lib/utils";

const BACKDROPS = { space, "zarok-battleground": zarokBattleground } as const;

/** Props for {@link GameScreen}. */
export interface GameScreenProps {
  /** The screen's name, used as the browser tab title. */
  title: string;
  /** The picture behind the content. Leave it out for a plain dark screen. */
  backdrop?: keyof typeof BACKDROPS;
  /** Darkens the picture so text stands out more. */
  dimmed?: boolean;
  /** The screen's content. */
  children: ReactNode;
  /** Extra classes for the content area, such as padding or a grid. */
  className?: string;
}

/**
 * The frame every screen shares: tab title, full-size backdrop and content
 * area. It is at least as tall as the window and scrolls when content is taller.
 *
 * @param props - See {@link GameScreenProps}.
 * @returns The screen.
 * @example
 * <GameScreen title="My planet" backdrop="space" className="p-14">...</GameScreen>
 */
export function GameScreen({
  title,
  backdrop,
  dimmed = false,
  children,
  className,
}: GameScreenProps) {
  return (
    <main className="relative isolate flex min-h-svh flex-1 flex-col overflow-clip max-md:portrait:min-h-0">
      <title>{`${title} - The Last Worldguard`}</title>
      {backdrop !== undefined && (
        <img
          src={BACKDROPS[backdrop]}
          alt=""
          className="fixed inset-0 -z-10 size-full object-cover"
        />
      )}
      {/* Keeps light text readable over the bright planet in the backdrop. */}
      {backdrop === "space" && (
        <div className="fixed inset-0 -z-10 bg-linear-to-r from-ink/75 to-ink/20 to-50%" />
      )}
      {dimmed && <div className="fixed inset-0 -z-10 bg-ink/55" />}
      <div className={cn("mx-auto flex w-full max-w-320 flex-1 flex-col", className)}>
        {children}
      </div>
    </main>
  );
}
