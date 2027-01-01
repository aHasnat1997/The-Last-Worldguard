import type { ServerPlayer } from "@/lib/api/player";
import { selectFightBlock, usePlayerStore } from "@/stores/player-store";

/** Props for {@link PeopleStatus}. */
export interface PeopleStatusProps {
  /** The player after the fight. */
  player: ServerPlayer;
}

/**
 * Tells how the player's people are after a fight, because every match costs
 * them food and health, and whether they can stand another one.
 *
 * @param props - See {@link PeopleStatusProps}.
 * @returns One line of text.
 */
export function PeopleStatus({ player }: PeopleStatusProps) {
  const fightBlock = usePlayerStore(selectFightBlock);
  const valueOf = (wanted: "food" | "health") =>
    player.planet.needs.find(({ id }) => id === wanted)?.value ?? 0;

  return (
    <p className="text-note font-medium text-muted">
      Your people: food {valueOf("food")}%, health {valueOf("health")}%.
      {fightBlock !== undefined && <span className="text-brass-light"> {fightBlock}.</span>}
    </p>
  );
}
