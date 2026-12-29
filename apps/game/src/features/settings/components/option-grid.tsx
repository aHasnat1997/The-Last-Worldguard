import type { ReactNode } from "react";

import { Action } from "@/components/ui/action";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { cn } from "@/lib/utils";

const COLUMNS = { 3: "grid-cols-3", 5: "grid-cols-5" } as const;

/** One thing the player can choose. */
export interface Option<Id extends string> {
  /** Identifies the option. */
  id: Id;
  /** Its name. */
  label: string;
  /** What it looks like. The label describes it, so it needs no text of its own. */
  picture: ReactNode;
}

/** Props for {@link OptionGrid}. */
export interface OptionGridProps<Id extends string> {
  /** Describes the group for screen readers. */
  label: string;
  /** The options. Give enough to fill every row. */
  options: readonly Option<Id>[];
  /** How many options are in a row. */
  columns: keyof typeof COLUMNS;
  /** The option in use. */
  chosenId: Id;
  /** Called with the option the player picks. */
  onChoose: (id: Id) => void;
  /** Called when the player presses Esc. */
  onBack: () => void;
}

/**
 * Pictures to choose one from. The arrow keys move between them and Enter
 * chooses, so looking around does not change anything yet.
 *
 * @param props - See {@link OptionGridProps}.
 * @returns The grid.
 */
export function OptionGrid<Id extends string>({
  label,
  options,
  columns,
  chosenId,
  onChoose,
  onBack,
}: OptionGridProps<Id>) {
  const { getItemProps } = useMenuNavigation({
    count: options.length,
    initialIndex: options.findIndex(({ id }) => id === chosenId),
    columns,
    onBack,
  });

  return (
    <ul aria-label={label} className={cn("grid gap-x-3 gap-y-2.5", COLUMNS[columns])}>
      {options.map(({ id, label: name, picture }, index) => {
        const isChosen = id === chosenId;
        return (
          <li key={id}>
            <Action
              {...getItemProps(index)}
              aria-pressed={isChosen}
              onClick={() => onChoose(id)}
              className="group flex w-full scroll-my-16 flex-col text-center text-caption font-medium transition-colors hover:text-brass-light active:text-brass"
            >
              <span
                className={cn(
                  "block w-full overflow-hidden border-4 bg-panel transition-colors",
                  isChosen ? "border-brass" : "border-ink group-data-selected:border-muted",
                )}
              >
                {picture}
              </span>
              <span className={cn("w-full py-0.5", isChosen && "bg-brass font-extrabold text-ink")}>
                {isChosen && <span aria-hidden>✓ </span>}
                {name}
              </span>
            </Action>
          </li>
        );
      })}
    </ul>
  );
}
