import { ResourceList } from "@/components/game/resource-list";
import { SlantedButton } from "@/components/ui/slanted-button";
import type { MenuItemProps } from "@/hooks/use-menu-navigation";
import { useShortfall } from "@/hooks/use-shortfall";

import type { Power } from "../types";

/** Props for {@link UpgradeButton}. */
export interface UpgradeButtonProps {
  /** The power to upgrade. */
  power: Power;
  /** Connects the button to the screen's selection. */
  item: MenuItemProps;
  /** Called when the player wants to upgrade. */
  onSelect: () => void;
}

/**
 * Upgrades the chosen power, or says what is missing.
 *
 * @param props - See {@link UpgradeButtonProps}.
 * @returns The button.
 */
export function UpgradeButton({ power, item, onSelect }: UpgradeButtonProps) {
  return (
    <SlantedButton
      {...item}
      className="ml-auto px-8.5 text-title short:px-4 short:text-note"
      disabledReason={useShortfall(power.cost)}
      onClick={onSelect}
    >
      <span className="mr-2.5">Upgrade {power.name}</span>
      <ResourceList amounts={power.cost} iconClassName="size-7.5" />
    </SlantedButton>
  );
}
