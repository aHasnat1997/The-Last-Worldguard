import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { ResourceKind } from "@/types/resource";

const ICONS: Readonly<Record<ResourceKind, { color: string; shape: ReactNode }>> = {
  food: {
    color: "fill-food",
    shape: (
      <>
        <path d="M16 10C8 6 4 12 5 19c1 7 6 10 11 7 5 3 10 0 11-7 1-7-3-13-11-9Z" />
        <path d="M16 10c0-4 2-6 6-7" fill="none" />
      </>
    ),
  },
  medicine: {
    color: "fill-medicine",
    shape: <path d="M12 4h8v8h8v8h-8v8h-8v-8H4v-8h8Z" />,
  },
  money: {
    color: "fill-money",
    shape: (
      <>
        <path d="M3 20l5-9h18l3 9v6H3Z" />
        <path d="M3 20h26" fill="none" />
      </>
    ),
  },
  coins: {
    color: "fill-brass",
    shape: (
      <>
        <circle cx="16" cy="15" r="9" />
        <ellipse cx="16" cy="16" rx="14" ry="4" transform="rotate(-14 16 16)" />
      </>
    ),
  },
};

/** Props for {@link ResourceIcon}. */
export interface ResourceIconProps {
  /** The resource to draw. */
  kind: ResourceKind;
  /** Extra classes, usually a size such as `size-10`. */
  className?: string;
}

/**
 * Draws a resource. Each one has its own shape as well as its own color.
 * It is hidden from screen readers, so always put the name or amount next to it.
 *
 * @param props - See {@link ResourceIconProps}.
 * @returns The icon.
 * @example
 * <ResourceIcon kind="food" className="size-10" />
 */
export function ResourceIcon({ kind, className }: ResourceIconProps) {
  const { color, shape } = ICONS[kind];
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 32"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-8.5 shrink-0 stroke-ink", color, className)}
    >
      {shape}
    </svg>
  );
}
