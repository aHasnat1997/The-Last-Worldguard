import { useRef, type PointerEvent } from "react";

import type { Control } from "../engine/types";

type Direction = Extract<Control, "left" | "right" | "up" | "down">;

const DIRECTIONS: readonly Direction[] = ["left", "right", "up", "down"];
/** Share of the pad's half size that the thumb must move before it counts. */
const DEAD_ZONE = 0.25;
/** Jumping by accident is worse than ducking, so up needs a clearer move. */
const JUMP_ZONE = 0.5;
const CROUCH_ZONE = 0.42;

/** Props for {@link TouchPad}. */
export interface TouchPadProps {
  /** Presses or releases a direction. */
  onPress: (control: Direction, isHeld: boolean) => void;
}

/**
 * A round pad for the thumb. Sliding changes the direction without letting go,
 * which makes diagonal jumps and power motions easy.
 *
 * @param props - See {@link TouchPadProps}.
 * @returns The pad.
 */
export function TouchPad({ onPress }: TouchPadProps) {
  const knobRef = useRef<HTMLDivElement>(null);

  const move = (x: number, y: number) => {
    const isHeld: Record<Direction, boolean> = {
      left: x < -DEAD_ZONE,
      right: x > DEAD_ZONE,
      up: y < -JUMP_ZONE,
      down: y > CROUCH_ZONE,
    };
    for (const direction of DIRECTIONS) onPress(direction, isHeld[direction]);
    // Written directly, because rendering for every movement would lag behind.
    const length = Math.max(1, Math.hypot(x, y));
    knobRef.current?.style.setProperty("translate", `${(x / length) * 75}% ${(y / length) * 75}%`);
  };
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    move(
      ((event.clientX - left) / width) * 2 - 1,
      ((event.clientY - top) / height) * 2 - 1,
    );
  };

  return (
    <div
      role="group"
      aria-label="Movement pad"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        follow(event);
      }}
      onPointerMove={follow}
      onLostPointerCapture={() => move(0, 0)}
      onContextMenu={(event) => event.preventDefault()}
      className="pointer-events-auto grid size-52 min-h-30 min-w-30 touch-none place-items-center rounded-full border-3 border-white/60 bg-ink/45"
    >
      <div ref={knobRef} className="size-2/5 rounded-full bg-white/75" />
    </div>
  );
}
