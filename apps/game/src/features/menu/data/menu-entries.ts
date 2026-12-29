import { getHeroPath } from "@/lib/data/heroes";

import type { MenuEntry } from "../types";

/** The large entries that lead to the game. */
export const MAIN_ENTRIES: readonly MenuEntry[] = [
  { label: "Challenge", to: "/challenge" },
  { label: "My planet", to: "/planet" },
  { label: "My avatar", to: "/avatar" },
  { label: "Heroes", to: getHeroPath("ronjoy") },
  { label: "Galaxy ranking", to: "/ranking" },
  { label: "Collectibles", to: "/collectibles" },
];

/** The small entries below them. */
export const SUPPORT_ENTRIES: readonly MenuEntry[] = [
  { label: "How to fight", to: "/how-to-fight" },
  { label: "Settings", to: "/settings" },
];
