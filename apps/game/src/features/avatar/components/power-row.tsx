import { SlantedButton } from "@/components/ui/slanted-button";
import type { MenuItemProps } from "@/hooks/use-menu-navigation";

import type { Power } from "../types";

/** Props for {@link PowerRow}. */
export interface PowerRowProps {
  /** The power to show. */
  power: Power;
  /** Connects the row to the screen's selection. */
  item: MenuItemProps;
  /** Called when the player activates the row. */
  onSelect: () => void;
}

/**
 * One power: what it does, how to use it and its level.
 *
 * @param props - See {@link PowerRowProps}.
 * @returns A list item with a button.
 */
export function PowerRow({ power, item, onSelect }: PowerRowProps) {
  return (
    <li>
      <SlantedButton
        {...item}
        variant="panel"
        size="row"
        className="group flex-wrap justify-between gap-x-4.5 pr-6.5"
        onClick={onSelect}
      >
        <span className="flex-1 basis-60">
          <span className="block text-heading leading-7.5 font-extrabold uppercase">
            {power.name}
          </span>
          <span className="block text-caption font-medium text-muted group-hover:text-inherit group-data-selected:text-inherit">
            {power.description}
          </span>
        </span>
        <span className="flex items-baseline gap-4.5 max-md:basis-full max-md:justify-between short:basis-full short:justify-between">
          <span className="text-note font-medium">{power.input}</span>
          <span className="min-w-18 text-right font-extrabold whitespace-nowrap">
            Level {power.level}
          </span>
        </span>
      </SlantedButton>
    </li>
  );
}
