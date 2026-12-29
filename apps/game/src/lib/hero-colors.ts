import type { HeroId } from "@/types/hero";

/** The Tailwind classes that give each hero their own colors. */
export const HERO_COLORS: Readonly<Record<HeroId, { background: string; name: string }>> = {
  ronjoy: { background: "bg-rust", name: "text-rust-glow" },
  himani: { background: "bg-frost", name: "text-frost-glow" },
  bijoya: { background: "bg-storm", name: "text-storm-glow" },
  kankal: { background: "bg-bone", name: "text-bone-glow" },
  surjo: { background: "bg-jade", name: "text-jade-glow" },
  dipti: { background: "bg-gold", name: "text-gold-glow" },
  raktima: { background: "bg-crimson", name: "text-crimson-glow" },
  timir: { background: "bg-moss", name: "text-moss-glow" },
  chhaya: { background: "bg-violet", name: "text-violet-glow" },
  jyoti: { background: "bg-sky", name: "text-sky-glow" },
};
