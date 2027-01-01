import { getHeroPath } from "@/lib/data/heroes";

import type { MenuEntry } from "../types";

/** What the game is about. It gets the big button. */
export const PLAY_ENTRY: MenuEntry = { label: "Play", to: "/play" };

/** Everything else, in one row. */
export const MENU_ENTRIES: readonly MenuEntry[] = [
  { label: "My planet", to: "/planet" },
  { label: "My avatar", to: "/avatar" },
  { label: "Heroes", to: getHeroPath("orun") },
  { label: "Galaxy ranking", to: "/ranking" },
  { label: "Collectibles", to: "/collectibles" },
  { label: "How to fight", to: "/how-to-fight" },
  { label: "Settings", to: "/settings" },
];
