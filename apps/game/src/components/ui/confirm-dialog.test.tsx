import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ConfirmDialog } from "./confirm-dialog";

function setup() {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(
    <ConfirmDialog
      open
      title="Upgrade farm?"
      description="This costs 350 money."
      confirmLabel="Upgrade"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />,
  );
  return { user: userEvent.setup(), onConfirm, onCancel };
}

describe("ConfirmDialog", () => {
  it("starts on Cancel, so Enter alone never confirms", async () => {
    const { user, onConfirm, onCancel } = setup();
    await vi.waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus());
    await user.keyboard("{Enter}");
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("confirms after moving with the arrow keys", async () => {
    const { user, onConfirm } = setup();
    await vi.waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus());
    await user.keyboard("{ArrowLeft}{Enter}");
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
