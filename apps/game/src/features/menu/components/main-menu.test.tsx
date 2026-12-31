import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";

import { usePlayerStore } from "@/stores/player-store";

import { MainMenu } from "./main-menu";

const open = () => {
  const router = createMemoryRouter([
    { path: "/", element: <MainMenu /> },
    { path: "/play", element: <p>Play screen</p> },
    { path: "/planet", element: <p>Planet screen</p> },
  ]);
  render(<RouterProvider router={router} />);
  return userEvent.setup();
};

describe("MainMenu", () => {
  beforeEach(() => usePlayerStore.setState({ heroId: "orun" }));

  it("shows only the hero the player has chosen", () => {
    open();
    expect(screen.getByRole("img", { name: "Orun" })).toBeInTheDocument();
    act(() => usePlayerStore.getState().chooseHero("himani"));
    expect(screen.getByRole("img", { name: "Himani" })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "Orun" })).not.toBeInTheDocument();
  });

  it("opens the game modes with Enter", async () => {
    const user = open();
    await user.keyboard("{Enter}");
    expect(await screen.findByText("Play screen")).toBeInTheDocument();
  });

  it("reaches the other screens with the arrow keys", async () => {
    const user = open();
    await user.keyboard("{ArrowRight}{Enter}");
    expect(await screen.findByText("Planet screen")).toBeInTheDocument();
  });
});
