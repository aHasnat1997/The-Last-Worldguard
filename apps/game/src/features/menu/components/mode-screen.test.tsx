import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { ModeScreen } from "./mode-screen";

const open = () => {
  const router = createMemoryRouter(
    [
      { path: "/", element: <p>Main menu</p> },
      { path: "/play", element: <ModeScreen /> },
      { path: "/battle", element: <p>Planets</p> },
    ],
    { initialEntries: ["/play"] },
  );
  render(<RouterProvider router={router} />);
  return userEvent.setup();
};

describe("ModeScreen", () => {
  it("opens the battle with Enter", async () => {
    await open().keyboard("{Enter}");
    expect(await screen.findByText("Planets")).toBeInTheDocument();
  });

  it("announces multiplayer without opening it", async () => {
    const user = open();
    const multiplayer = screen.getByRole("button", { name: /Upcoming.*Multiplayer/ });
    expect(multiplayer).toHaveAttribute("aria-disabled", "true");
    await user.keyboard("{ArrowRight}{Enter}");
    expect(multiplayer).toBeInTheDocument();
  });

  it("goes back with Esc", async () => {
    await open().keyboard("{Escape}");
    expect(await screen.findByText("Main menu")).toBeInTheDocument();
  });
});
