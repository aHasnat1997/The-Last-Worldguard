import { useState } from "react";

import { SlantedButton } from "@/components/ui/slanted-button";
import { TextField } from "@/components/ui/text-field";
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
      <TextField
        label="Planet name"
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          setMessage("");
        }}
        maxLength={MAX_PLANET_NAME}
        autoComplete="off"
        isInvalid={isEmpty}
        hint={isEmpty ? "Type a name first." : `Up to ${String(MAX_PLANET_NAME)} characters.`}
      />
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
