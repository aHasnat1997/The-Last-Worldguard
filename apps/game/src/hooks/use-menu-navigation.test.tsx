import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SlantedButton } from "@/components/ui/slanted-button";

import { useMenuNavigation, type MenuNavigationOptions } from "./use-menu-navigation";

const LABELS = ["One", "Two", "Three"];

function Menu({
  onSelect,
  ...options
}: Partial<MenuNavigationOptions> & { onSelect?: (label: string) => void }) {
  const { getItemProps } = useMenuNavigation({ count: LABELS.length, ...options });
  return (
    <>
      {LABELS.map((label, index) => {
        const { selected, ...props } = getItemProps(index);
        return (
          <button key={label} {...props} data-selected={selected} onClick={() => onSelect?.(label)}>
            {label}
          </button>
        );
      })}
      <div role="dialog">
        <button>Inside dialog</button>
      </div>
      <div role="tablist">
        <button>Tab</button>
      </div>
    </>
  );
}

const selected = () => document.querySelector('[data-selected="true"]')?.textContent;

describe("useMenuNavigation", () => {
  it("moves with the arrows before anything has focus, and wraps around", async () => {
    const user = userEvent.setup();
    render(<Menu />);
    expect(selected()).toBe("One");
    await user.keyboard("{ArrowDown}");
    expect(selected()).toBe("Two");
    expect(screen.getByText("Two")).toHaveFocus();
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(selected()).toBe("Three");
    await user.keyboard("{ArrowDown}");
    expect(selected()).toBe("One");
  });

  it("only reacts to the arrows of its orientation", async () => {
    const user = userEvent.setup();
    render(<Menu orientation="horizontal" />);
    await user.keyboard("{ArrowDown}");
    expect(selected()).toBe("One");
    await user.keyboard("{ArrowRight}");
    expect(selected()).toBe("Two");
  });

  it("activates the selected item exactly once with Enter", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Menu onSelect={onSelect} />);
    await user.keyboard("{Enter}");
    expect(onSelect.mock.calls).toEqual([["One"]]);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onSelect.mock.calls).toEqual([["One"], ["Two"]]);
  });

  it("goes back with Esc and runs shortcuts", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    const openAvatar = vi.fn();
    render(<Menu onBack={onBack} shortcuts={{ a: openAvatar }} />);
    await user.keyboard("{Escape}A{Control>}a{/Control}");
    expect(onBack).toHaveBeenCalledOnce();
    expect(openAvatar).toHaveBeenCalledOnce();
  });

  it("selects with the mouse and activates with a click", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Menu onSelect={onSelect} />);
    fireEvent.pointerOver(screen.getByText("Three"), { pointerType: "mouse" });
    expect(selected()).toBe("Three");
    await user.click(screen.getByText("Two"));
    expect(onSelect).toHaveBeenCalledWith("Two");
    expect(selected()).toBe("Two");
  });

  it("hides the keys it handles from everyone else, and only those", async () => {
    const user = userEvent.setup();
    const onKey = vi.fn((event: KeyboardEvent) => event.key);
    document.addEventListener("keydown", onKey);
    render(<Menu onBack={() => undefined} />);
    await user.keyboard("{Escape}{ArrowDown}x");
    document.removeEventListener("keydown", onKey);
    expect(onKey.mock.results.map(({ value }) => value as string)).toEqual(["x"]);
  });

  it("does not get stuck on a disabled item", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    function Shop() {
      const { getItemProps } = useMenuNavigation({ count: 2, onBack });
      return (
        <>
          <SlantedButton {...getItemProps(0)} disabledReason="Need 5 more food">
            Farm
          </SlantedButton>
          <SlantedButton {...getItemProps(1)}>Leave</SlantedButton>
        </>
      );
    }
    render(<Shop />);
    screen.getByRole("button", { name: /Farm/ }).focus();
    await user.keyboard("{Escape}{ArrowDown}");
    expect(onBack).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Leave" })).toHaveFocus();
  });

  it("leaves other dialogs alone, and leaves only the arrows to tabs", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    render(<Menu onBack={onBack} />);
    screen.getByText("Inside dialog").focus();
    await user.keyboard("{ArrowDown}{Escape}");
    expect(selected()).toBe("One");
    expect(onBack).not.toHaveBeenCalled();
    screen.getByText("Tab").focus();
    await user.keyboard("{ArrowDown}{Escape}");
    expect(selected()).toBe("One");
    expect(onBack).toHaveBeenCalledOnce();
  });
});
