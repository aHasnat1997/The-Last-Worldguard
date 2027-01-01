import type { MenuItemProps } from "@/hooks/use-menu-navigation";

import type { Power } from "../types";
import { PowerRow } from "./power-row";

/** Props for {@link PowersPanel}. */
export interface PowersPanelProps {
  /** The heading above the powers. */
  title: string;
  /** The powers to show. */
  powers: readonly Power[];
  /** Creates the props for a position in the screen's selection. */
  getItemProps: (index: number) => MenuItemProps;
  /** Called with the position of the power that receives focus. */
  onChoose: (powerIndex: number) => void;
  /** Called when the player activates a power. */
  onUpgrade: (power: Power) => void;
}

/**
 * The content of the Powers tab: the list of powers.
 *
 * @param props - See {@link PowersPanelProps}.
 * @returns The panel.
 */
export function PowersPanel({
  title,
  powers,
  getItemProps,
  onChoose,
  onUpgrade,
}: PowersPanelProps) {
  return (
    <>
      <h2 className="mb-2.25 text-heading font-light text-muted uppercase">
        {title}
      </h2>
      <ul className="flex flex-col gap-2.25 short:pb-8">
        {powers.map((power, index) => {
          const item = getItemProps(index);
          return (
            <PowerRow
              key={power.id}
              power={power}
              item={{
                ...item,
                onFocus: () => {
                  item.onFocus();
                  onChoose(index);
                },
              }}
              onSelect={() => onUpgrade(power)}
            />
          );
        })}
      </ul>
    </>
  );
}
