import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeEach, expect, it } from "vitest";

import { useMatchStore } from "@/stores/match-store";
import { useOnlineStore } from "@/stores/online-store";
import { usePlayerStore } from "@/stores/player-store";
import { fakeServer, SERVER_PLAYER } from "@/test/fake-server";

import { ResultScreen } from "./result-screen";

beforeEach(() => {
  fakeServer({ "GET /api/player": () => [200, SERVER_PLAYER] });
  useOnlineStore.setState(useOnlineStore.getInitialState());
  useMatchStore.setState({
    challenge: {
      online: { id: 1, side: "left" },
      player: { name: "Nadia", heroId: "orun", planet: "Verdara", level: 1, stake: {} },
      opponent: { name: "Rafi", heroId: "timir", planet: "Umbra", level: 1, stake: {} },
      grounds: [],
    },
    outcome: "won",
  });
  const router = createMemoryRouter(
    [
      { path: "/result", element: <ResultScreen /> },
      { path: "/", element: <p>Menu</p> },
    ],
    { initialEntries: ["/result"] },
  );
  render(<RouterProvider router={router} />);
});

it("asks for a rematch and waits for the other player", async () => {
  expect(screen.getByRole("heading", { name: "Victory" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Rematch" }));
  expect(useOnlineStore.getState().rematch.isWanted).toBe(true);
  expect(screen.getByText("Waiting for Rafi...")).toBeVisible();
});

it("says when the other player wants one, or has gone", () => {
  act(() => useOnlineStore.setState({ rematch: { isWanted: false, isOffered: true } }));
  expect(screen.getByText("Rafi wants a rematch!")).toBeVisible();
  act(() => useOnlineStore.setState({ isAlone: true }));
  expect(screen.getByRole("button", { name: "Rematch" })).toHaveAttribute("aria-disabled", "true");
});

it("shows what the fight cost the people, and stops when it was too much", async () => {
  expect(await screen.findByText(/Your people: food 60%/)).toBeVisible();
  act(() => {
    usePlayerStore.setState({ lowNeeds: ["food"] });
  });
  expect(screen.getByRole("button", { name: /Rematch.*need food first/ })).toHaveAttribute("aria-disabled", "true");
});

it("leads to the main screen with Esc", async () => {
  await userEvent.keyboard("{Escape}");
  expect(await screen.findByText("Menu")).toBeInTheDocument();
});
