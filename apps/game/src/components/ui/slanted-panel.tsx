import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const slantedPanel = cva("slant-surface px-6 pt-2 pb-2.5", {
  variants: {
    tone: {
      dark: "text-white [--surface:color-mix(in_srgb,var(--color-panel)_86%,transparent)]",
      blood: "text-white [--surface:var(--color-accent)]",
      steel: "text-white [--surface:var(--color-steel)]",
    },
  },
  defaultVariants: { tone: "dark" },
});

/** Props for {@link SlantedPanel}. */
export interface SlantedPanelProps extends VariantProps<typeof slantedPanel> {
  /** The panel's content. It stays upright; only the surface is slanted. */
  children: ReactNode;
  /** Extra classes for layout. */
  className?: string;
}

/**
 * A slanted surface that groups content. For something clickable, use
 * `SlantedButton` with `variant="panel"`.
 *
 * @param props - See {@link SlantedPanelProps}.
 * @returns The panel.
 * @example
 * <SlantedPanel tone="blood">Current selection</SlantedPanel>
 */
export function SlantedPanel({ tone, children, className }: SlantedPanelProps) {
  return <div className={cn(slantedPanel({ tone }), className)}>{children}</div>;
}
