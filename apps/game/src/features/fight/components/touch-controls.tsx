import { cn } from "@/lib/utils";

import type { Control } from "../engine/types";
import { TouchPad } from "./touch-pad";

const BUTTONS: readonly { control: Control; label: string; text: string; color: string }[] = [
  { control: "lightPunch", label: "Light punch", text: "Punch", color: "bg-steel/75" },
  { control: "heavyPunch", label: "Heavy punch", text: "Punch+", color: "bg-iron/85" },
  { control: "super", label: "Super", text: "Super", color: "bg-brass/90 text-ink" },
  { control: "lightKick", label: "Light kick", text: "Kick", color: "bg-steel/75" },
  { control: "heavyKick", label: "Heavy kick", text: "Kick+", color: "bg-iron/85" },
  { control: "power", label: "Power", text: "Power", color: "bg-accent/85" },
];

/** Props for {@link TouchControls}. */
export interface TouchControlsProps {
  /** Presses or releases a control. */
  onPress: (control: Control, isHeld: boolean) => void;
}

/**
 * Buttons for thumbs. Only shown on touch screens, and several can be held at
 * once.
 *
 * @param props - See {@link TouchControlsProps}.
 * @returns The controls.
 */
export function TouchControls({ onPress }: TouchControlsProps) {
  return (
    <div
      // Attacks have their own sounds, so these buttons make none.
      data-silent
      className="pointer-events-none fixed inset-x-0 bottom-0 hidden touch-none items-end justify-between px-8 pb-6 select-none pointer-coarse:flex"
    >
      <TouchPad onPress={onPress} />
      <div className="pointer-events-auto grid grid-cols-3 gap-2.5">
        {BUTTONS.map(({ control, label, text, color }) => (
          <button
            key={control}
            type="button"
            aria-label={label}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              onPress(control, true);
            }}
            // Also fires when the finger slides off or the system takes over.
            onLostPointerCapture={() => onPress(control, false)}
            onContextMenu={(event) => event.preventDefault()}
            className={cn(
              "touch-target size-22 touch-none rounded-full border-3 border-white/70 text-key font-bold uppercase active:scale-90 active:border-white",
              color,
            )}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
