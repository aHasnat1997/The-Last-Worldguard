import { SlantedButton } from "@/components/ui/slanted-button";
import type { MenuItemProps } from "@/hooks/use-menu-navigation";
import { cn } from "@/lib/utils";

import type { MenuEntry } from "../types";

/** Props for {@link MenuLink}. */
export interface MenuLinkProps {
  /** The entry to show. */
  entry: MenuEntry;
  /** Connects the link to the menu's selection. */
  item: MenuItemProps;
  /** Extra classes, such as text sizes. */
  className: string;
}

/**
 * One entry of the main menu. The selected one is yellow and bold.
 *
 * @param props - See {@link MenuLinkProps}.
 * @returns A list item with a link.
 */
export function MenuLink({ entry, item, className }: MenuLinkProps) {
  return (
    <li>
      <SlantedButton
        {...item}
        variant="ghost"
        size="row"
        to={entry.to}
        className={cn(
          "w-fit justify-start py-0 font-light whitespace-nowrap uppercase data-selected:font-extrabold",
          className,
        )}
      >
        {entry.label}
      </SlantedButton>
    </li>
  );
}
