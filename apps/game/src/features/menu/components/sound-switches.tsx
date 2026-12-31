import type { ReactNode } from "react";

import { SlantedButton } from "@/components/ui/slanted-button";
import type { MenuItemProps } from "@/hooks/use-menu-navigation";
import { cn } from "@/lib/utils";
import { useSoundStore } from "@/stores/sound-store";

/** Props for {@link SoundSwitches}. */
export interface SoundSwitchesProps {
  /** Connects the music button to the menu's selection. */
  musicItem: MenuItemProps;
  /** Connects the effects button to the menu's selection. */
  effectsItem: MenuItemProps;
}

/**
 * Two buttons that switch the music and the other sounds off or on.
 *
 * @param props - See {@link SoundSwitchesProps}.
 * @returns The buttons.
 */
export function SoundSwitches({ musicItem, effectsItem }: SoundSwitchesProps) {
  const { isMusicOn, areEffectsOn, toggleMusic, toggleEffects } = useSoundStore();
  return (
    <div role="group" aria-label="Sound" className="flex gap-2">
      <Switch label="Music" isOn={isMusicOn} onToggle={toggleMusic} item={musicItem}>
        <path d="M12 24V7l14-3v17" />
        <circle cx="8.5" cy="24" r="3.5" className="fill-current" />
        <circle cx="22.5" cy="21" r="3.5" className="fill-current" />
      </Switch>
      <Switch label="Effects" isOn={areEffectsOn} onToggle={toggleEffects} item={effectsItem}>
        <path d="M4 12h5l8-7v22l-8-7H4Z" className="fill-current" />
        <path d="M22 11q4 5 0 10M26 7q7 9 0 18" />
      </Switch>
    </div>
  );
}

/** Props for {@link Switch}. */
interface SwitchProps {
  /** What it switches. */
  label: string;
  /** Whether it is on. */
  isOn: boolean;
  /** Called when the player presses it. */
  onToggle: () => void;
  /** Connects the button to the menu's selection. */
  item: MenuItemProps;
  /** The lines of its icon. */
  children: ReactNode;
}

/**
 * One of the buttons. Off is shown by a line through the icon and by the word,
 * so color is not the only signal.
 *
 * @param props - See {@link SwitchProps}.
 * @returns The button.
 */
function Switch({ label, isOn, onToggle, item, children }: SwitchProps) {
  return (
    <SlantedButton
      {...item}
      variant="panel"
      aria-label={label}
      aria-pressed={isOn}
      onClick={onToggle}
      className="min-w-26 gap-2.5 px-4 py-2 short:min-w-24 short:px-3 short:py-1"
    >
      <svg
        aria-hidden
        viewBox="0 0 32 32"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-7 shrink-0 fill-none stroke-current"
      >
        <g className={cn(!isOn && "opacity-50")}>{children}</g>
        {!isOn && <path d="M4 4l24 24" />}
      </svg>
      <span aria-hidden>{isOn ? "On" : "Off"}</span>
    </SlantedButton>
  );
}
