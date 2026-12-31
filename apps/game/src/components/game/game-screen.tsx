import type { ReactNode } from "react";

import space from "@/assets/backgrounds/space.webp";
import { cn } from "@/lib/utils";
import { selectGround, usePlayerStore } from "@/stores/player-store";

import { GroundImage } from "./ground-image";

/** Props for {@link GameScreen}. */
export interface GameScreenProps {
  /** The screen's name, used as the browser tab title. */
  title: string;
  /**
   * The picture behind the content: the dark sky, or the player's own
   * battleground. Leave it out for a plain dark screen.
   */
  backdrop?: "space" | "home";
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
  const ground = usePlayerStore(selectGround);

  return (
    <main className="relative isolate flex min-h-svh flex-1 flex-col overflow-clip max-md:portrait:min-h-0">
      <title>{`${title} - The Last Worldguard`}</title>
      {backdrop === "space" && (
        <img src={space} alt="" className="fixed inset-0 -z-10 size-full object-cover" />
      )}
      {backdrop === "home" && (
        <div className="fixed inset-0 -z-10">
          <GroundImage planet={ground} />
          {/* Painted worlds are bright and busy, and text has to win. */}
          <div className="absolute inset-0 bg-ink/72" />
        </div>
      )}
      {/* Keeps light text readable over the light in the backdrop. */}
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
