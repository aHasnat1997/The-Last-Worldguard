import { Badge } from "@/components/ui/badge";
import type { PlayerRow } from "@/lib/types";

/**
 * Shows whether a player is online or blocked.
 *
 * @param props - The player.
 * @param props.player - The account.
 * @returns The badges.
 */
export function PlayerBadges({ player }: { /** The account. */ player: PlayerRow }) {
  if (player.blockedAt !== null) {
    return <Badge className="bg-destructive/15 text-destructive">Blocked</Badge>;
  }
  return player.isOnline ? (
    <Badge className="bg-good/15 text-good">Online</Badge>
  ) : (
    <Badge variant="secondary">Offline</Badge>
  );
}
