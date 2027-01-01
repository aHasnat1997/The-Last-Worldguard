import type { PlanetName } from "./types";

/** What kind of world each planet is, and what the Fading takes from it. */
export const PLANET_STORIES: Readonly<Record<PlanetName, string>> = {
  Verdara:
    "Golden forests stand around green seas, and every root is joined to every other. Since the Fading, whole valleys have stopped answering.",
  Agnis:
    "Black rock floats on a burning sea. Its forges once lit the night on both sides of the planet. Now half of them are cold.",
  Noctis:
    "A dark land under violet mist, where people read the time from the stars. There are fewer stars to read each year.",
  Kharun:
    "Sand and red stone, and beneath them a city of kings. The wells are so deep now that nobody hears the bucket land.",
  Raktis:
    "Blood-red crystal grows over everything that is left alone. It used to sing in the wind. It has become very quiet.",
  Himara:
    "Blue glaciers and frozen seas, with warm halls cut deep into the ice. The ice still holds. The lamps inside are going out.",
  Umbra:
    "A black world with violet light behind its cracks, in the dark between all planets. Nothing grows here, and something is kept here.",
  Celestia:
    "White islands between golden clouds. They have begun to sink, a hand's width each season, and nobody knows what is below.",
  Vajra:
    "Bronze islands under a storm that never ends. The cities live on lightning, and the lightning comes less often than it did.",
  Sanctum:
    "Pale halls with veins of gold, built around ten thousand bells. One of them still rings.",
};
