import type { Instruction } from "../data/instructions";

/** Props for {@link InstructionList}. */
export interface InstructionListProps {
  /** The moves in order. */
  items: readonly Instruction[];
}

/**
 * Lists moves and how to do them. Touch screens see button names instead of
 * keys.
 *
 * @param props - See {@link InstructionListProps}.
 * @returns The list.
 * @example
 * <InstructionList items={getPowerInstructions("ronjoy")} />
 */
export function InstructionList({ items }: InstructionListProps) {
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-muted">
      {items.map(({ name, keys, touch }) => (
        <div key={name} className="col-span-2 grid grid-cols-subgrid">
          <dt className="font-semibold text-white">{name}</dt>
          <dd className="text-right">
            <span className="pointer-coarse:hidden">{keys}</span>
            <span className="hidden pointer-coarse:inline">{touch}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
