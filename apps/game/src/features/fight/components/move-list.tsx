import type { HeroId } from "@/types/hero";

import { ATTACKS, getPowerInstructions, TECHNIQUES } from "../data/instructions";
import { InstructionList } from "./instruction-list";

/** Props for {@link MoveList}. */
export interface MoveListProps {
  /** The player's hero. */
  heroId: HeroId;
}

/**
 * Lists the keys of a hero's moves during a fight, powers first.
 *
 * @param props - See {@link MoveListProps}.
 * @returns The list.
 */
export function MoveList({ heroId }: MoveListProps) {
  return (
    <>
      <InstructionList items={[...getPowerInstructions(heroId), ...ATTACKS, ...TECHNIQUES]} />
      <p className="mt-3 pointer-coarse:hidden">
        Move with the left and right arrows, jump with up, crouch with down.
      </p>
    </>
  );
}
