import { ResourceIcon } from "@/components/game/resource-icon";
import { ResourceList } from "@/components/game/resource-list";
import { SlantedButton } from "@/components/ui/slanted-button";
import { StatBar, type StatBarProps } from "@/components/ui/stat-bar";
import type { MenuItemProps } from "@/hooks/use-menu-navigation";
import { useShortfall } from "@/hooks/use-shortfall";
import type { ResourceKind } from "@/types/resource";

import type { Need } from "../types";

/** Below this value a need is urgent. */
const LOW = 25;
const FULL = 100;

const LOOKS: Readonly<
  Record<Need["id"], { icon: ResourceKind; tone: NonNullable<StatBarProps["tone"]> }>
> = {
  food: { icon: "food", tone: "food" },
  health: { icon: "medicine", tone: "medicine" },
  city: { icon: "money", tone: "money" },
};

/**
 * Puts the state of a need into words, so the bar's color is not the only sign.
 *
 * @param need - The need.
 * @returns Text such as "Running low".
 */
function describeNeed({ value, level }: Need): string {
  if (level !== undefined) return `Level ${level}`;
  return value < LOW ? "Running low" : `${value}%`;
}

/** Props for {@link NeedRow}. */
export interface NeedRowProps {
  /** The need to show. */
  need: Need;
  /** Connects the row to the screen's selection. */
  item: MenuItemProps;
  /** Called when the player wants to help. */
  onSelect: () => void;
}

/**
 * One need with its bar and the action that improves it. The whole row is the
 * button, which gives touch players a large target.
 *
 * @param props - See {@link NeedRowProps}.
 * @returns A list item with a button.
 */
export function NeedRow({ need, item, onSelect }: NeedRowProps) {
  const { icon, tone } = LOOKS[need.id];
  const shortfall = useShortfall(need.cost);
  const isLow = need.level === undefined && need.value < LOW;

  return (
    <li>
      <SlantedButton
        {...item}
        variant="panel"
        size="row"
        className="pr-4.5 pl-5.5"
        disabledReason={need.value >= FULL ? "Your people have enough" : shortfall}
        onClick={onSelect}
      >
        <ResourceIcon kind={icon} className="size-10" />
        <span className="ml-4 flex min-w-0 flex-1 flex-col gap-1.25">
          <span className="flex items-baseline justify-between gap-3 leading-7.5">
            <span className="text-heading leading-7.5 font-extrabold uppercase">{need.name}</span>
            <span className="text-note font-medium uppercase">{describeNeed(need)}</span>
          </span>
          {/* The words next to it already say this. */}
          <span aria-hidden>
            <StatBar
              label={need.name}
              value={need.value}
              tone={isLow ? "danger" : tone}
              size="sm"
            />
          </span>
        </span>
        <span className="ml-4 flex min-w-26 flex-col items-end">
          <span className="text-note font-extrabold uppercase">{need.actionLabel}</span>
          <ResourceList
            amounts={need.cost}
            className="text-caption font-medium"
            iconClassName="size-6"
          />
        </span>
      </SlantedButton>
    </li>
  );
}
