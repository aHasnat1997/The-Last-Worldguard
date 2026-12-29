import type { HeroId } from "@/types/hero";

/** The Tailwind classes that color one hero's page. */
export interface HeroTheme {
  /** The upper part of the page. */
  page: string;
  /** Text directly on the page. */
  text: string;
  /** The huge name behind the hero. */
  name: string;
  /** The slope the hero stands on. */
  floor: string;
  /** The frame around the silhouette. */
  silhouette: string;
  /** The frames around the close-ups. */
  detail: string;
  /** Hover and focus colors of links, which must stand out from the page. */
  link: string;
}

/** Bijli's page is light, so it needs dark text and dark highlights. */
export const HERO_THEMES: Readonly<Record<HeroId, HeroTheme>> = {
  rudro: {
    page: "bg-crimson",
    text: "text-white",
    name: "text-crimson-light",
    floor: "bg-lavender",
    silhouette: "bg-sun",
    detail: "bg-lavender",
    link: "hover:text-sun-light",
  },
  tushar: {
    page: "bg-indigo",
    text: "text-white",
    name: "text-indigo-light",
    floor: "bg-lavender",
    silhouette: "bg-ice",
    detail: "bg-lavender",
    link: "hover:text-sun-light",
  },
  bijli: {
    page: "bg-lavender",
    text: "text-ink",
    name: "text-lavender-dark",
    floor: "bg-sun",
    silhouette: "bg-blue-light",
    detail: "bg-blue-light",
    link: "hover:text-blue focus-visible:outline-ink",
  },
};
