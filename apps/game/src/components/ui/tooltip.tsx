import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import type { ReactElement } from "react";

/** Props for {@link Tooltip}. */
export interface TooltipProps {
  /** The extra information. */
  text: string;
  /** The focusable element that shows the tooltip, usually a button or link. */
  children: ReactElement;
}

/**
 * Shows a short hint on hover and focus. Touch screens never show it, so do
 * not put anything essential here.
 *
 * @param props - See {@link TooltipProps}.
 * @returns The element with its tooltip.
 * @example
 * <Tooltip text="Down, forward, punch"><SlantedButton>Ember shot</SlantedButton></Tooltip>
 */
export function Tooltip({ text, children }: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner sideOffset={8} className="z-50">
          <TooltipPrimitive.Popup className="slant-surface px-5 py-1 text-caption font-medium text-on-sun transition-opacity [--surface:var(--color-white)] data-ending-style:opacity-0 data-starting-style:opacity-0">
            {text}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
