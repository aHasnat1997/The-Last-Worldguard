import type { ReactNode } from "react";

import { Action, type ActionProps } from "@/components/ui/action";
import { cn } from "@/lib/utils";

/** Props for {@link KeyHint}. */
export interface KeyHintProps extends Pick<ActionProps, "to" | "replace" | "onClick"> {
  /** The text on the key, such as "Esc". */
  keyName: string;
  /** What the key does. */
  children: ReactNode;
  /** Extra classes for layout. */
  className?: string;
}

/**
 * Shows a keyboard key and what it does. With `to` or `onClick` it can also be
 * clicked or tapped, so players without a keyboard get the same action.
 *
 * @param props - See {@link KeyHintProps}.
 * @returns A hint, link or button.
 * @example
 * <KeyHint keyName="Esc" to="/">Back</KeyHint>
 */
export function KeyHint({ keyName, children, className, to, replace, onClick }: KeyHintProps) {
  const layout = cn("inline-flex items-center gap-3 font-medium uppercase", className);
  const content = (
    <>
      <kbd className="-skew-x-8 bg-white px-3 font-sans text-key font-semibold not-italic text-ink transition-colors group-hover:bg-brass-light group-active:bg-brass">
        {keyName}
      </kbd>{" "}
      {children}
    </>
  );

  if (to === undefined && onClick === undefined) return <span className={layout}>{content}</span>;
  return (
    <Action
      to={to}
      replace={replace}
      onClick={onClick}
      className={cn("group touch-target transition-colors hover:text-brass-light", layout)}
    >
      {content}
    </Action>
  );
}
