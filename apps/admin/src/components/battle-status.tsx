import { Badge } from "@/components/ui/badge";
import type { Battle } from "@/lib/types";

const LOOKS = {
  won: { label: "Won", className: "bg-good/15 text-good" },
  lost: { label: "Lost", className: "bg-destructive/15 text-destructive" },
  open: { label: "Open", className: "bg-muted text-muted-foreground" },
} as const;

/**
 * Shows how a battle ended for the player.
 *
 * @param props - The status of the battle.
 * @param props.status - How it stands.
 * @returns A badge.
 */
export function BattleStatus({ status }: Pick<Battle, "status">) {
  const { label, className } = LOOKS[status];
  return <Badge className={className}>{label}</Badge>;
}
