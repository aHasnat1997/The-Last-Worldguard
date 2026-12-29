import { useId, useState } from "react";

import { SlantedButton } from "@/components/ui/slanted-button";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { cleanPlanetName, MAX_PLANET_NAME } from "@/lib/planet-name";
import { selectPlanetName, usePlayerStore } from "@/stores/player-store";

/** Props for {@link PlanetNameForm}. */
export interface PlanetNameFormProps {
  /** Called when the player presses Esc outside the text field. */
  onBack: () => void;
}

/**
 * Lets the player rename their planet, or return to the name it came with.
 *
 * @param props - See {@link PlanetNameFormProps}.
 * @returns The form.
 */
export function PlanetNameForm({ onBack }: PlanetNameFormProps) {
  const fieldId = useId();
  const name = usePlayerStore(selectPlanetName);
  const isRenamed = usePlayerStore((player) => player.planetName !== null);
  const originalName = usePlayerStore((player) => HERO_SUMMARIES[player.heroId].planet);
  const renamePlanet = usePlayerStore((player) => player.renamePlanet);
  const [draft, setDraft] = useState(name);
  const [message, setMessage] = useState("");
  useMenuNavigation({ count: 0, onBack });

  const cleaned = cleanPlanetName(draft);
  const isEmpty = cleaned === "";
  const rename = (next: string | null) => {
    const shown = next ?? originalName;
    renamePlanet(next);
    setDraft(shown);
    setMessage(`Your planet is now called ${shown}.`);
  };
  const save = () => {
    if (!isEmpty && cleaned !== name) rename(cleaned);
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="flex flex-col items-start"
    >
      <label htmlFor={fieldId} className="text-body font-extrabold">
        Planet name
      </label>
      <input
        id={fieldId}
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          setMessage("");
        }}
        maxLength={MAX_PLANET_NAME}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={isEmpty}
        aria-describedby={`${fieldId}-hint`}
        className="touch-target mt-1.5 w-full max-w-110 border-4 border-steel bg-ink px-4 py-2 text-title font-medium text-white transition-colors hover:border-ash focus:border-brass"
      />
      <p id={`${fieldId}-hint`} className="mt-1.5 text-caption text-muted">
        {isEmpty ? "Type a name first." : `Up to ${String(MAX_PLANET_NAME)} characters.`}
      </p>
      <div className="mt-5 flex flex-wrap gap-4 short:mt-2">
        <SlantedButton disabled={isEmpty || cleaned === name} onClick={save}>
          Save name
        </SlantedButton>
        {isRenamed && (
          <SlantedButton variant="secondary" onClick={() => rename(null)}>
            Back to {originalName}
          </SlantedButton>
        )}
      </div>
      <p role="status" className="mt-4 min-h-8 text-body font-medium text-brass-light">
        {message}
      </p>
    </form>
  );
}
