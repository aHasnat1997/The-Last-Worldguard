import type { HeroId } from "@/types/hero";

/** The Tailwind classes that give each hero their own colors. */
export const HERO_COLORS: Readonly<Record<HeroId, { background: string; name: string }>> = {
  rudro: { background: "bg-ember", name: "text-sun" },
  tushar: { background: "bg-frost", name: "text-ice" },
  bijli: { background: "bg-blue-light", name: "text-sun-light" },
};
