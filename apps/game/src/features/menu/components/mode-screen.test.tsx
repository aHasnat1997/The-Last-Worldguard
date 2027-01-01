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
      { path: "/multiplayer", element: <p>Friends</p> },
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

  it("opens multiplayer next to it", async () => {
    await open().keyboard("{ArrowRight}{Enter}");
    expect(await screen.findByText("Friends")).toBeInTheDocument();
  });

  it("goes back with Esc", async () => {
    await open().keyboard("{Escape}");
    expect(await screen.findByText("Main menu")).toBeInTheDocument();
  });
});
