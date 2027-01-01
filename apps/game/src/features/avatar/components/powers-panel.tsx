import type { MenuItemProps } from "@/hooks/use-menu-navigation";

import type { Avatar, Power } from "../types";
import { PowerRow } from "./power-row";
import { WoundPanel } from "./wound-panel";

/** Props for {@link PowersPanel}. */
export interface PowersPanelProps {
  /** The avatar to show. */
  avatar: Avatar;
  /** Creates the props for a position in the screen's selection. Healing is first. */
  getItemProps: (index: number) => MenuItemProps;
  /** Called with the position of the power that receives focus. */
  onChoose: (powerIndex: number) => void;
  /** Called when the player wants to heal. */
  onHeal: () => void;
  /** Called when the player activates a power. */
  onUpgrade: (power: Power) => void;
}

/**
 * The content of the Powers tab: wounds and the list of powers.
 *
 * @param props - See {@link PowersPanelProps}.
 * @returns The panel.
 */
export function PowersPanel({
  avatar,
  getItemProps,
  onChoose,
  onHeal,
  onUpgrade,
}: PowersPanelProps) {
  return (
    <>
      <WoundPanel avatar={avatar} item={getItemProps(0)} onHeal={onHeal} />
      <h2 className="mt-7.5 mb-2.25 short:mt-3 text-heading font-light text-muted uppercase">
        {avatar.element} powers
      </h2>
      <ul className="flex flex-col gap-2.25 short:pb-8">
        {avatar.powers.map((power, index) => {
          const item = getItemProps(index + 1);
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
