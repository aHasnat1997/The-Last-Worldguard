import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from "react";

/** Text fields use every key themselves. */
const TEXT_FIELD_SELECTOR = 'input, textarea, select, [contenteditable="true"]';
const DIALOG_SELECTOR = '[role="dialog"]';
/** Tabs move with the arrow keys, but Esc must still go back. */
const OWN_ARROWS_SELECTOR = '[role="tablist"]';

const STEPS = {
  vertical: { ArrowUp: -1, ArrowDown: 1 },
  horizontal: { ArrowLeft: -1, ArrowRight: 1 },
  both: { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 },
} as const satisfies Record<string, Partial<Record<string, number>>>;

/** Settings for {@link useMenuNavigation}. */
export interface MenuNavigationOptions {
  /** How many items can be selected. */
  count: number;
  /** The item selected at first. */
  initialIndex?: number;
  /** Which arrow keys move the selection. */
  orientation?: keyof typeof STEPS;
  /**
   * How many items are in a row, for a grid. Up and down then move by a whole
   * row. Fill every row, so that wrapping around stays in the same column.
   */
  columns?: number;
  /** Called when the player presses Esc. */
  onBack?: () => void;
  /** Extra single-key actions, keyed by lowercase letter. */
  shortcuts?: Readonly<Record<string, () => void>>;
}

/** Props that turn an element into a menu item. Spread them on a button or link. */
export interface MenuItemProps {
  /** Registers the element so the hook can focus and activate it. */
  ref: (element: HTMLElement | null) => void;
  /** Only the selected item is in the Tab order, as in a native menu. */
  tabIndex: 0 | -1;
  /** Whether this is the selected item. */
  selected: boolean;
  /** Selects the item when it receives focus. */
  onFocus: () => void;
  /** Selects the item when the mouse moves over it. */
  onPointerEnter: (event: PointerEvent) => void;
}

/** What {@link useMenuNavigation} returns. */
export interface MenuNavigation {
  /** The position of the selected item. */
  selectedIndex: number;
  /** Creates the props for the item at a position. */
  getItemProps: (index: number) => MenuItemProps;
}

/**
 * Keyboard, mouse and touch selection for one screen. Arrows move the
 * selection, Enter activates it and Esc goes back.
 *
 * Use it once per screen, and once inside a dialog. It listens to the whole
 * document, so the arrow keys work before the player has clicked anything.
 *
 * @param options - See {@link MenuNavigationOptions}.
 * @returns The selected position and a function that creates item props.
 * @example
 * const { getItemProps } = useMenuNavigation({ count: 2, onBack: goBack });
 * <SlantedButton {...getItemProps(0)}>Play</SlantedButton>
 */
export function useMenuNavigation({
  count,
  initialIndex = 0,
  orientation = "vertical",
  columns,
  onBack,
  shortcuts,
}: MenuNavigationOptions): MenuNavigation {
  const [requestedIndex, setRequestedIndex] = useState(initialIndex);
  const elements = useRef(new Map<number, HTMLElement>());
  // The list can shrink while its last item is selected.
  const selectedIndex = Math.max(0, Math.min(requestedIndex, count - 1));

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest(TEXT_FIELD_SELECTOR)) return;
    // While a dialog is open, only the menu inside it may react.
    const dialog = target?.closest(DIALOG_SELECTOR);
    if (dialog && !dialog.contains(elements.current.get(selectedIndex) ?? null)) return;

    const steps: Partial<Record<string, number>> =
      columns === undefined
        ? STEPS[orientation]
        : { ...STEPS.horizontal, ArrowUp: -columns, ArrowDown: columns };
    const step = target?.closest(OWN_ARROWS_SELECTOR) ? undefined : steps[event.key];
    const shortcut = event.repeat ? undefined : shortcuts?.[event.key.toLowerCase()];

    if (step !== undefined && count > 0) {
      const next = (selectedIndex + step + count) % count;
      setRequestedIndex(next);
      const element = elements.current.get(next);
      element?.focus();
      // Focus alone can leave the item half under buttons pinned to the bottom.
      element?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && target === document.body && !event.repeat) {
      // A focused control already reacts to Enter by itself.
      elements.current.get(selectedIndex)?.click();
    } else if (event.key === "Escape" && onBack && !event.repeat) {
      onBack();
    } else if (shortcut) {
      shortcut();
    } else {
      return;
    }
    event.preventDefault();
    // The key is used up. Otherwise the Esc that opens a dialog also closes it,
    // because the dialog starts listening before the event has finished.
    event.stopPropagation();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    // Capture, because a disabled button swallows every key except Tab. Without
    // it, the player would get stuck on an item they cannot afford.
    document.addEventListener("keydown", listener, { capture: true });
    return () => document.removeEventListener("keydown", listener, { capture: true });
  }, []);

  const getItemProps = (index: number): MenuItemProps => ({
    ref: (element) => {
      if (element) elements.current.set(index, element);
      else elements.current.delete(index);
    },
    tabIndex: index === selectedIndex ? 0 : -1,
    selected: index === selectedIndex,
    onFocus: () => setRequestedIndex(index),
    onPointerEnter: (event) => {
      // Focus follows the mouse, so Enter always activates the highlighted item.
      if (event.pointerType === "mouse") elements.current.get(index)?.focus({ preventScroll: true });
    },
  });

  return { selectedIndex, getItemProps };
}
