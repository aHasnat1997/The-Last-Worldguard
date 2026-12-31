import { SlantedButton } from "@/components/ui/slanted-button";
import { VolumeSlider } from "@/components/ui/volume-slider";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { playEffect, prepareEffects } from "@/lib/audio/effects";
import { selectIsMuted, useSoundStore } from "@/stores/sound-store";

/** Props for {@link SoundPanel}. */
export interface SoundPanelProps {
  /** Called when the player presses Esc. */
  onBack: () => void;
}

/** Lets the player hear how loud a fight will be. */
function playExample(): void {
  void prepareEffects(["hit-heavy"]).then(() => playEffect("hit-heavy"));
}

/**
 * Lets the player choose how loud the music and the other sounds are, or turn
 * everything off.
 *
 * @param props - See {@link SoundPanelProps}.
 * @returns The settings.
 */
export function SoundPanel({ onBack }: SoundPanelProps) {
  const sound = useSoundStore();
  const { toggleMute, setMusicVolume, setEffectsVolume } = sound;
  useMenuNavigation({ count: 0, onBack });

  return (
    <div className="flex flex-col items-start gap-4 short:gap-1">
      <VolumeSlider
        label="Music"
        value={sound.isMusicOn ? sound.musicVolume : 0}
        onChange={setMusicVolume}
        onBack={onBack}
      />
      <VolumeSlider
        label="Hits, powers and buttons"
        value={sound.areEffectsOn ? sound.effectsVolume : 0}
        onChange={setEffectsVolume}
        onRelease={playExample}
        onBack={onBack}
      />
      <SlantedButton variant="secondary" className="mt-2" onClick={toggleMute}>
        {selectIsMuted(sound) ? "Turn sound on" : "Turn sound off"}
      </SlantedButton>
    </div>
  );
}
