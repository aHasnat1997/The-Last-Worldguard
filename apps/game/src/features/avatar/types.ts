import type { ServerUpgrade } from "@/lib/api/player";
import type { PowerId } from "@/types/hero";

/** A move the avatar can use in a fight. */
export interface Power extends ServerUpgrade<PowerId> {
  /** The power's name. */
  name: string;
  /** What it does. */
  description: string;
  /** The buttons that trigger it. */
  input: string;
}

/** The player's avatar. */
export interface Avatar {
  /** The avatar's level. */
  level: number;
  /** Its powers. */
  powers: readonly Power[];
}
