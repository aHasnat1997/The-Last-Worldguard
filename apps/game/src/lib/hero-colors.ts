import type { HeroId } from "@/types/hero";

/** The Tailwind classes that color everything about one hero. */
export interface HeroColors {
  /** Behind the hero. Dark enough for light text. */
  background: string;
  /** The hero's name on a dark panel. */
  name: string;
  /** Frames around a silhouette or a close-up. */
  frame: string;
}

/** The Tailwind classes that give each hero their own colors. */
export const HERO_COLORS: Readonly<Record<HeroId, HeroColors>> = {
  orun: { background: "bg-jade", name: "text-jade-glow", frame: "bg-jade-glow/60" },
  gorath: { background: "bg-rust", name: "text-rust-glow", frame: "bg-rust-glow/60" },
  chhaya: { background: "bg-violet", name: "text-violet-glow", frame: "bg-violet-glow/60" },
  kankal: { background: "bg-ember", name: "text-ember-glow", frame: "bg-ember-glow/60" },
  raktima: { background: "bg-crimson", name: "text-crimson-glow", frame: "bg-crimson-glow/60" },
  himani: { background: "bg-frost", name: "text-frost-glow", frame: "bg-frost-glow/60" },
  timir: { background: "bg-void", name: "text-void-glow", frame: "bg-void-glow/60" },
  aurelia: { background: "bg-sky", name: "text-sky-glow", frame: "bg-sky-glow/60" },
  kallista: { background: "bg-gold", name: "text-gold-glow", frame: "bg-gold-glow/60" },
  vesper: { background: "bg-bone", name: "text-bone-glow", frame: "bg-bone-glow/60" },
};
