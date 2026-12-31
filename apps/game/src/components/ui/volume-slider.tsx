import { useId } from "react";

const PERCENT = 100;
/** How much one press of an arrow key changes. */
const STEP = 5;

/** Props for {@link VolumeSlider}. */
export interface VolumeSliderProps {
  /** What gets louder. */
  label: string;
  /** The loudness, from 0 to 1. */
  value: number;
  /** Called while the player moves it. */
  onChange: (value: number) => void;
  /** Called when the player lets go, for example to play an example. */
  onRelease?: () => void;
  /** Called when the player presses Esc on it. */
  onBack?: () => void;
}

/**
 * Sets how loud something is, with the mouse, a finger or the arrow keys.
 *
 * @param props - See {@link VolumeSliderProps}.
 * @returns The slider with its label and value.
 * @example
 * <VolumeSlider label="Music" value={0.5} onChange={setMusicVolume} />
 */
export function VolumeSlider({ label, value, onChange, onRelease, onBack }: VolumeSliderProps) {
  const id = useId();
  const percent = Math.round(value * PERCENT);
  return (
    <div className="w-full max-w-110">
      <div className="flex justify-between text-body font-extrabold">
        <label htmlFor={id}>{label}</label>
        <span aria-hidden className="text-brass">
          {percent}%
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={PERCENT}
        step={STEP}
        value={percent}
        aria-valuetext={`${String(percent)}%`}
        onChange={(event) => onChange(Number(event.target.value) / PERCENT)}
        onPointerUp={onRelease}
        onKeyUp={(event) => {
          if (event.key.startsWith("Arrow")) onRelease?.();
        }}
        onKeyDown={(event) => {
          // Menus leave the keys of a field alone, so it has to go back by itself.
          if (event.key === "Escape") onBack?.();
        }}
        className="touch-target mt-2 w-full cursor-pointer accent-accent-light"
      />
    </div>
  );
}
