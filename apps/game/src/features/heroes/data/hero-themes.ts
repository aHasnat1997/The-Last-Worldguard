import type { HeroId } from "@/types/hero";

/** The Tailwind classes that color one hero's page. */
export interface HeroTheme {
  /** The page while the arena is loading. */
  page: string;
  /** The frames around the silhouette and the close-ups. */
  frame: string;
}

/** Every page is dark enough for light text. */
export const HERO_THEMES: Readonly<Record<HeroId, HeroTheme>> = {
  ronjoy: { page: "bg-rust", frame: "bg-rust-glow/60" },
  himani: { page: "bg-frost", frame: "bg-frost-glow/60" },
  bijoya: { page: "bg-storm", frame: "bg-storm-glow/60" },
  kankal: { page: "bg-bone", frame: "bg-bone-glow/60" },
  surjo: { page: "bg-jade", frame: "bg-jade-glow/60" },
  dipti: { page: "bg-gold", frame: "bg-gold-glow/60" },
  raktima: { page: "bg-crimson", frame: "bg-crimson-glow/60" },
  timir: { page: "bg-moss", frame: "bg-moss-glow/60" },
  chhaya: { page: "bg-violet", frame: "bg-violet-glow/60" },
  jyoti: { page: "bg-sky", frame: "bg-sky-glow/60" },
};
