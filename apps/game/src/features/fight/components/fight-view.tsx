import { useEffect, useEffectEvent } from "react";

import { KeyHint } from "@/components/ui/key-hint";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { useMatchStore } from "@/stores/match-store";
import type { Challenge } from "@/types/match";

import { usePause } from "../hooks/use-pause";
import { useSound } from "../hooks/use-sound";
import { useStage } from "../hooks/use-stage";
import type { StartStage } from "../stage/create-stage";
import { Announcement } from "./announcement";
import { FighterHud } from "./fighter-hud";
import { HitCounter } from "./hit-counter";
import { PauseMenu } from "./pause-menu";
import { PowerMeter } from "./power-meter";
import { RoundTimer } from "./round-timer";
import { TouchControls } from "./touch-controls";

/** Where a third round is fought, when both have won one. */
const LAST_GROUND = "Broken moon";
const KEY_HINTS = [
  { keyName: "Q, W", action: "Punch" },
  { keyName: "A, S", action: "Kick" },
  { keyName: "D", action: "Power" },
  { keyName: "E", action: "Super" },
] as const;

/** Props for {@link FightView}. */
export interface FightViewProps {
  /** Who fights, and where. */
  challenge: Challenge;
  /** Starts the loaded fight. */
  start: StartStage;
}

/**
 * The fight with its interface on top.
 *
 * @param props - See {@link FightViewProps}.
 * @returns The screen's content.
 */
export function FightView({ challenge, start }: FightViewProps) {
  const { grounds } = challenge;
  const heroes = { left: challenge.player.heroId, right: challenge.opponent.heroId };
  const names = { left: HERO_SUMMARIES[heroes.left].name, right: HERO_SUMMARIES[heroes.right].name };
  const finish = useMatchStore((state) => state.finish);
  const controls = usePause();
  const sound = useSound();
  const { parentRef, status, press } = useStage({
    start,
    isPaused: controls.step !== "running",
    isMuted: sound.isMuted,
  });
  useMenuNavigation({ count: 0, onBack: controls.pause });

  const pauseWhenHidden = useEffectEvent(() => {
    if (document.hidden && controls.step === "running") controls.pause();
  });
  useEffect(() => {
    const listener = () => pauseWhenHidden();
    document.addEventListener("visibilitychange", listener);
    return () => document.removeEventListener("visibilitychange", listener);
  }, []);

  return (
    <>
      <h1 className="sr-only">
        {names.left} against {names.right}
      </h1>
      <div ref={parentRef} aria-hidden className="fixed inset-0 -z-10 overflow-hidden" />
      {status && (
        <>
          {/* Keeps the names and meters readable over a bright moon or sky. */}
          <div className="fixed inset-x-0 top-0 -z-10 h-44 bg-linear-to-b from-ink/85 via-ink/65 to-transparent short:h-28" />
          <div className="fixed inset-x-0 bottom-0 -z-10 h-36 bg-linear-to-t from-ink/80 via-ink/50 to-transparent short:h-24" />
          <div className="grid grid-cols-[1fr_10.5rem_1fr] items-start max-sm:grid-cols-[1fr_7rem_1fr]">
            <FighterHud
              heroId={heroes.left}
              planet={challenge.player.planet}
              status={status.fighters.left}
              totalRounds={grounds.length}
              side="left"
            />
            <RoundTimer
              secondsLeft={status.secondsLeft}
              round={status.round}
              ground={grounds[status.round - 1]?.planet ?? LAST_GROUND}
            />
            <FighterHud
              heroId={heroes.right}
              planet={challenge.opponent.planet}
              status={status.fighters.right}
              totalRounds={grounds.length}
              side="right"
            />
          </div>
          <HitCounter hits={status.hits} />
          <Announcement message={status.message} />
          <footer className="mt-auto grid grid-cols-[1fr_auto_1fr] items-end gap-6 pointer-coarse:order-1 pointer-coarse:mt-1">
            <PowerMeter name={names.left} power={status.fighters.left.power} side="left" />
            <div className="flex flex-wrap items-center justify-center gap-x-5">
              {KEY_HINTS.map(({ keyName, action }) => (
                <KeyHint
                  key={keyName}
                  keyName={keyName}
                  className="text-caption text-lift max-lg:hidden pointer-coarse:hidden"
                >
                  {action}
                </KeyHint>
              ))}
              <KeyHint keyName="Esc" onClick={controls.pause}>
                Pause
              </KeyHint>
            </div>
            <PowerMeter name={names.right} power={status.fighters.right.power} side="right" />
          </footer>
        </>
      )}
      <TouchControls onPress={press} />
      <PauseMenu
        controls={controls}
        sound={sound}
        heroId={heroes.left}
        onLeave={() => finish("lost")}
      />
    </>
  );
}
