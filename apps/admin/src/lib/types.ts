/** One part of a long list. */
export interface Page<T> {
  /** What is on this page. */
  items: readonly T[];
  /** How many there are on all pages. */
  total: number;
  /** How many a full page has. */
  size: number;
}

/** A number of a period and of the one before it. */
export interface Change {
  /** Now. */
  current: number;
  /** As many days before. */
  previous: number;
}

/** What a player owns. */
export interface Resources {
  /** Food for battles and the people. */
  food: number;
  /** Medicine for battles and the people. */
  medicine: number;
  /** Money for upgrades and battles. */
  money: number;
  /** Coins for special upgrades. */
  coins: number;
}

/** A player in a list. */
export interface PlayerRow extends Resources {
  /** Identifies the account. */
  id: number;
  /** What other players see. */
  name: string;
  /** What they sign in with. */
  email: string;
  /** When they joined. */
  createdAt: string;
  /** When they were last there, or null if that was before it was counted. */
  lastSeenAt: string | null;
  /** When an admin blocked them, or null. */
  blockedAt: string | null;
  /** Why they are blocked. */
  blockReason: string;
  /** Their hero. */
  heroId: string;
  /** Their level. */
  level: number;
  /** Battles they won. */
  wins: number;
  /** Battles they lost. */
  losses: number;
  /** Whether the game is open right now. */
  isOnline: boolean;
}

/** A battle against the computer. */
export interface Battle {
  /** Identifies it. */
  id: number;
  /** How it stands. */
  status: "open" | "won" | "lost";
  /** The hero of the player. */
  heroId: string;
  /** The other hero. */
  opponentId: string;
  /** The level of the player. */
  playerLevel: number;
  /** The level of the other side. */
  opponentLevel: number;
  /** When it began. */
  startedAt: string;
  /** When it ended, or null. */
  finishedAt: string | null;
}

/** Something an admin did. */
export interface AuditEntry {
  /** Identifies it. */
  id: number;
  /** When. */
  time: string;
  /** Who. */
  admin: string;
  /** What. */
  action: string;
  /** The account it was about, or 0. */
  accountId: number;
  /** The name of that account at the time. */
  accountName: string;
  /** More about it. */
  detail: string;
}
