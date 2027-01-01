import { SlantedButton } from "@/components/ui/slanted-button";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";

/** One choice in a dialog. */
export interface DialogAction {
  /** The button's text. */
  label: string;
  /** Called when the player chooses it. */
  onSelect: () => void;
}

/** Props for {@link DialogActions}. */
export interface DialogActionsProps {
  /** The choices in order. */
  actions: readonly DialogAction[];
  /** The position of the choice that is selected at first. */
  initialAction?: number | undefined;
}

/**
 * The buttons of a `Dialog`. Separate from the dialog so that its keyboard
 * navigation only exists while the dialog is open.
 *
 * @param props - See {@link DialogActionsProps}.
 * @returns The row of buttons.
 * @example
 * <DialogActions actions={[{ label: "Resume", onSelect: resume }]} />
 */
export function DialogActions({ actions, initialAction }: DialogActionsProps) {
  const { selectedIndex, getItemProps } = useMenuNavigation({
    count: actions.length,
    initialIndex: initialAction,
    orientation: "both",
  });

  return (
    <div className="mt-7 flex flex-wrap gap-4">
      {actions.map(({ label, onSelect }, index) => (
        <SlantedButton
          // Not the label: a button that changes its text must keep the focus.
          key={index}
          {...getItemProps(index)}
          variant={index === selectedIndex ? "primary" : "secondary"}
          onClick={onSelect}
        >
          {label}
        </SlantedButton>
      ))}
    </div>
  );
}
