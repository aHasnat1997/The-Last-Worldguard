import { Button } from "@base-ui/react/button";
import type { HTMLAttributes, Ref } from "react";
import { Link } from "react-router";

type NativeProps = Pick<
  HTMLAttributes<HTMLElement>,
  "aria-label" | "aria-pressed" | "children" | "className" | "onClick" | "onFocus" | "onPointerEnter" | "tabIndex"
>;

/** Props for {@link Action}. */
export interface ActionProps extends NativeProps {
  /** Gives access to the rendered element. */
  ref?: Ref<HTMLElement> | undefined;
  /** Route to open. Renders a link instead of a button. */
  to?: string | undefined;
  /** Use "submit" for the button that sends a form. */
  type?: "submit" | undefined;
  /** Replaces the current page in the browser history instead of adding one. */
  replace?: boolean | undefined;
  /** Blocks the action. It can still be focused, so its explanation can be read. */
  disabled?: boolean | undefined;
  /** Marks the current selection for styling with `data-selected:`. */
  selected?: boolean | undefined;
}

/**
 * An unstyled control: a link when it navigates, a button when it acts.
 * A disabled link becomes a disabled button, because links cannot be disabled.
 *
 * @param props - See {@link ActionProps}.
 * @returns A link or button element.
 * @example
 * <Action to="/planet">My planet</Action>
 */
export function Action({
  ref,
  to,
  type,
  replace = false,
  disabled = false,
  selected = false,
  ...props
}: ActionProps) {
  const selection = selected ? { "data-selected": "" } : {};

  if (to !== undefined && !disabled) {
    return (
      <Link
        ref={ref as Ref<HTMLAnchorElement>}
        to={to}
        replace={replace}
        {...selection}
        {...props}
      />
    );
  }
  return (
    <Button
      ref={ref}
      type={type ?? "button"}
      disabled={disabled}
      focusableWhenDisabled
      {...selection}
      {...props}
    />
  );
}
