import { GroundImage } from "@/components/game/ground-image";
import { HeroImage } from "@/components/game/hero-image";
import { PlanetImage } from "@/components/game/planet-image";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { selectGround, selectPlanetName, selectPlanetLook, usePlayerStore } from "@/stores/player-store";

/**
 * Everything the player chose in one picture: their hero on their battleground,
 * under their planet. Each choice shows here at once.
 *
 * @returns The picture with a name plate.
 */
export function WorldPreview() {
  const heroId = usePlayerStore((player) => player.heroId);
  const look = usePlayerStore(selectPlanetLook);
  const ground = usePlayerStore(selectGround);
  const planetName = usePlayerStore(selectPlanetName);
  const { name } = HERO_SUMMARIES[heroId];

  return (
    <section
      aria-label="Your world"
      className="relative isolate flex h-90 flex-col justify-end overflow-hidden sm:sticky sm:top-0 sm:h-svh"
    >
      <GroundImage planet={ground} className="-z-10 object-bottom" />
      <div className="absolute inset-0 -z-10 mist" />
      <PlanetImage look={look} alt="" className="absolute top-4 left-4 -z-10 h-auto w-1/3" />
      <HeroImage
        heroId={heroId}
        alt=""
        className="-mb-2.5 min-h-0 w-full flex-1 object-contain object-bottom px-4 pt-20 short:pt-6"
      />
      <div className="relative mb-5.5 bg-panel py-2 pr-6 pl-15 max-md:pl-6">
        <p className="lettering text-action wrap-anywhere text-brass">{planetName}</p>
        <p className="font-medium">Home of {name}</p>
      </div>
    </section>
  );
}
