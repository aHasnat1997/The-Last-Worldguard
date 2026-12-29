import { ResourceList } from "@/components/game/resource-list";
import { SlantedButton } from "@/components/ui/slanted-button";
import type { MenuItemProps } from "@/hooks/use-menu-navigation";
import { useShortfall } from "@/hooks/use-shortfall";

import type { Upgrade } from "../types";

/** Props for {@link UpgradeRow}. */
export interface UpgradeRowProps {
  /** The building to show. */
  upgrade: Upgrade;
  /** Connects the row to the screen's selection. */
  item: MenuItemProps;
  /** Called when the player wants to upgrade it. */
  onSelect: () => void;
}

/**
 * One building with its level and the price of the next one.
 *
 * @param props - See {@link UpgradeRowProps}.
 * @returns A list item with a button.
 */
export function UpgradeRow({ upgrade, item, onSelect }: UpgradeRowProps) {
  return (
    <li className="border-t-2 border-blue-light">
      <SlantedButton
        {...item}
        variant="ghost"
        size="row"
        className="-mx-4 w-[calc(100%+2rem)] px-4 py-0.5"
        disabledReason={useShortfall(upgrade.cost)}
        onClick={onSelect}
      >
        <span className="flex-1 font-extrabold uppercase">{upgrade.name}</span>
        <span className="mr-4.5 font-light">Level {upgrade.level}</span>
        <ResourceList amounts={upgrade.cost} iconClassName="size-6.5" />
      </SlantedButton>
    </li>
  );
}
