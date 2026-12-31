import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** One tab and the content it shows. */
export interface TabItem {
  /** Identifies the tab. */
  id: string;
  /** The tab's name. */
  label: string;
  /** Shown while the tab is active. */
  content: ReactNode;
}

/** Props for {@link Tabs}. */
export interface TabsProps {
  /** Describes the group of tabs for screen readers. */
  label: string;
  /** The tabs in order. */
  items: readonly TabItem[];
  /** The id of the active tab. */
  activeId: string;
  /** Called with the id of the tab the player opens. */
  onChange: (id: string) => void;
  /** Moves the tabs and their content closer together, for long lists. */
  isDense?: boolean;
  /** Extra classes for layout. */
  className?: string;
}

/**
 * Switches between views in one place. The active tab is yellow, bold and
 * underlined, so color is not its only signal.
 *
 * @param props - See {@link TabsProps}.
 * @returns The tab list and the active panel.
 * @example
 * <Tabs label="Avatar" activeId={tab} onChange={setTab}
 *   items={[{ id: "powers", label: "Powers", content: <Powers /> }]} />
 */
export function Tabs({ label, items, activeId, onChange, isDense = false, className }: TabsProps) {
  return (
    <TabsPrimitive.Root
      value={activeId}
      onValueChange={(id: string) => onChange(id)}
      className={className}
    >
      <TabsPrimitive.List
        aria-label={label}
        activateOnFocus
        className={cn("flex flex-wrap short:gap-x-4", isDense ? "gap-x-5" : "gap-x-9")}
      >
        {items.map(({ id, label: tabLabel }) => (
          <TabsPrimitive.Tab
            key={id}
            value={id}
            className="touch-target border-b-5 border-transparent text-title font-light uppercase text-muted transition-colors hover:text-brass-light active:text-brass data-active:border-accent-light data-active:font-extrabold data-active:text-brass"
          >
            {tabLabel}
          </TabsPrimitive.Tab>
        ))}
      </TabsPrimitive.List>
      {items.map(({ id, content }) => (
        <TabsPrimitive.Panel key={id} value={id} className={isDense ? "pt-3" : "pt-8"}>
          {content}
        </TabsPrimitive.Panel>
      ))}
    </TabsPrimitive.Root>
  );
}
