import { cva, type VariantProps } from "class-variance-authority";

import { Action, type ActionProps } from "@/components/ui/action";
import { cn } from "@/lib/utils";

/** Gray instead of the hero's color while selected: that color promises that Enter will work. */
const DISABLED = [
  "data-disabled:cursor-not-allowed data-disabled:text-muted data-disabled:[--surface:var(--color-panel)]",
  "data-disabled:data-selected:text-white data-disabled:data-selected:[--surface:var(--color-steel)]",
];

const slantedButton = cva(
  [
    "slant-surface touch-target inline-flex items-center justify-center text-left",
    "transition-[color,translate] active:translate-y-0.5 data-disabled:active:translate-y-0",
    DISABLED,
  ],
  {
    variants: {
      variant: {
        primary:
          "text-white [--surface:var(--color-accent)] hover:[--surface:var(--color-accent-light)] active:[--surface:var(--color-accent-dark)]",
        secondary:
          "text-white [--surface:var(--color-steel)] hover:[--surface:var(--color-ash)] active:[--surface:var(--color-ink)]",
        danger:
          "text-ink [--surface:var(--color-brass)] hover:[--surface:var(--color-brass-light)] active:[--surface:var(--color-white)]",
        panel:
          "text-white [--surface:color-mix(in_srgb,var(--color-panel)_86%,transparent)] hover:[--surface:var(--color-iron)] active:[--surface:var(--color-ink)] data-selected:[--surface:var(--color-accent)]",
        ghost:
          "text-white [--surface:transparent] hover:text-brass-light active:text-brass data-selected:text-white data-selected:[--surface:var(--color-accent)]",
      },
      size: {
        md: "px-6 py-2.25 text-body font-extrabold uppercase",
        lg: "px-8.5 pt-1.5 pb-2 text-action font-extrabold uppercase",
        xl: "px-8.5 pt-1.5 pb-2 text-action-lg font-extrabold uppercase",
        row: "w-full px-6 pt-2 pb-2.5",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

/** Props for {@link SlantedButton}. */
export interface SlantedButtonProps extends ActionProps, VariantProps<typeof slantedButton> {
  /**
   * Why the action is not possible, such as "Need 150 more money". Disables the
   * button and shows the reason under its label.
   */
  disabledReason?: string | undefined;
}

/**
 * The game's main button, with a slanted surface. Give it `to` to navigate or
 * `onClick` to act.
 *
 * @param props - See {@link SlantedButtonProps}.
 * @returns The button or link.
 * @example
 * <SlantedButton size="lg" to="/battle">Challenge a planet</SlantedButton>
 * <SlantedButton disabledReason="Need 150 more money">Upgrade</SlantedButton>
 */
export function SlantedButton({
  variant,
  size,
  className,
  children,
  disabled,
  disabledReason,
  ...props
}: SlantedButtonProps) {
  return (
    <Action
      {...props}
      className={cn(slantedButton({ variant, size }), className)}
      disabled={disabled === true || disabledReason !== undefined}
    >
      {disabledReason === undefined ? (
        children
      ) : (
        <span className="flex w-full flex-col items-start">
          <span className="flex w-full items-center">{children}</span>{" "}
          <span className="text-caption font-medium normal-case text-brass-light">
            {disabledReason}
          </span>
        </span>
      )}
    </Action>
  );
}
