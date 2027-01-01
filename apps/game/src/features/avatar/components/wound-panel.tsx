import { ResourceList } from "@/components/game/resource-list";
import { SlantedButton } from "@/components/ui/slanted-button";
import { StatBar } from "@/components/ui/stat-bar";
import type { MenuItemProps } from "@/hooks/use-menu-navigation";
import { useShortfall } from "@/hooks/use-shortfall";

import type { Avatar } from "../types";

/** Props for {@link WoundPanel}. */
export interface WoundPanelProps {
  /** The avatar whose health is shown. */
  avatar: Avatar;
  /** Connects the heal button to the screen's selection. */
  item: MenuItemProps;
  /** Called when the player wants to heal. */
  onHeal: () => void;
}

/**
 * The avatar's health and a button to heal it.
 *
 * @param props - See {@link WoundPanelProps}.
 * @returns The panel.
 */
export function WoundPanel({ avatar, item, onHeal }: WoundPanelProps) {
  const { health, maxHealth, healCost } = avatar;
  const isHealthy = health >= maxHealth;
  const shortfall = useShortfall(healCost);

  return (
    <section className="flex flex-wrap items-center gap-5">
      <div className="flex min-w-60 flex-1 flex-col gap-1.5">
        <p className="flex justify-between text-heading">
          <span className="font-extrabold uppercase">{isHealthy ? "Healthy" : "Wounded"}</span>
          <span className="font-medium">
            {health} / {maxHealth}
          </span>
        </p>
        <StatBar label="Health" value={health} max={maxHealth} />
      </div>
      <SlantedButton
        {...item}
        variant={item.selected ? "primary" : "danger"}
        disabledReason={isHealthy ? "No wounds" : shortfall}
        onClick={onHeal}
      >
        <span className="mr-2">Heal</span>
        <ResourceList amounts={healCost} iconClassName="size-7.5" />
      </SlantedButton>
    </section>
  );
}
