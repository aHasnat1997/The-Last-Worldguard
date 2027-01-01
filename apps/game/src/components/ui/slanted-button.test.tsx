import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { SlantedButton } from "./slanted-button";

describe("SlantedButton", () => {
  it("cannot be used but explains why when something is missing", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <SlantedButton disabledReason="Need 150 more money" onClick={onClick}>
        Upgrade
      </SlantedButton>,
    );
    const button = screen.getByRole("button", { name: "Upgrade Need 150 more money" });
    await user.click(button);
    button.focus();
    await user.keyboard("{Enter}");
    expect(button).toHaveFocus();
    expect(onClick).not.toHaveBeenCalled();
  });

  it("is a link when it navigates, unless it is disabled", () => {
    const { rerender } = render(<SlantedButton to="/planet">Go</SlantedButton>, {
      wrapper: MemoryRouter,
    });
    expect(screen.getByRole("link", { name: "Go" })).toHaveAttribute("href", "/planet");
    rerender(
      <SlantedButton to="/planet" disabled>
        Go
      </SlantedButton>,
    );
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go" })).toHaveAttribute("aria-disabled", "true");
  });
});
