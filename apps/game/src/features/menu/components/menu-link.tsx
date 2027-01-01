import { SlantedButton } from "@/components/ui/slanted-button";
import type { MenuItemProps } from "@/hooks/use-menu-navigation";

import type { MenuEntry } from "../types";

/** Props for {@link MenuLink}. */
export interface MenuLinkProps {
  /** The entry to show. */
  entry: MenuEntry;
  /** Connects the link to the menu's selection. */
  item: MenuItemProps;
}

/**
 * One entry of the main menu. The selected one has the color of the player's hero.
 *
 * @param props - See {@link MenuLinkProps}.
 * @returns A list item with a link.
 */
export function MenuLink({ entry, item }: MenuLinkProps) {
  return (
    <li>
      <SlantedButton
        {...item}
        variant="ghost"
        size="row"
        to={entry.to}
        className="px-5 py-1 text-heading font-medium whitespace-nowrap uppercase max-md:px-3 short:px-3.5 short:text-body"
      >
        {entry.label}
      </SlantedButton>
    </li>
  );
}
