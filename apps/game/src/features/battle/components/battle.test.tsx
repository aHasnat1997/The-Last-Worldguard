import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";

import { useMatchStore } from "@/stores/match-store";
import { usePlayerStore } from "@/stores/player-store";

import { BattleScreen } from "./battle-screen";
import { VersusScreen } from "./versus-screen";

const open = async (address: string) => {
  const router = createMemoryRouter(
    [
      { path: "/battle", element: <BattleScreen /> },
      { path: "/battle/:heroId", element: <VersusScreen /> },
      { path: "/fight", element: <p>Fight</p> },
    ],
    { initialEntries: [address] },
  );
  await act(async () => {
    render(<RouterProvider router={router} />);
    await Promise.resolve();
  });
  return userEvent.setup();
};

describe("Battle", () => {
  beforeEach(() => {
    useMatchStore.setState({ challenge: null, outcome: null });
    usePlayerStore.setState({
      heroId: "orun",
      planetName: null,
      ground: null,
      balance: { food: 500, medicine: 500, money: 900, coins: 0 },
    });
  });

  it("fights the planet the player picks, first there and then at home", async () => {
    const user = await open("/battle");
    await user.click(screen.getByRole("link", { name: "Fight Timir on Umbra" }));
    expect(await screen.findByRole("heading", { name: "Verdara against Umbra" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Fight" }));
    await user.click(screen.getByRole("button", { name: "Stake and fight" }));
    expect(await screen.findByText("Fight")).toBeInTheDocument();
    const { challenge } = useMatchStore.getState();
    expect(challenge?.opponent.heroId).toBe("timir");
    expect(challenge?.grounds.map(({ planet }) => planet)).toEqual(["Umbra", "Verdara"]);
  });

  it("offers every planet but the player's own", async () => {
    await open("/battle");
    expect(screen.getAllByRole("link", { name: /^Fight / })).toHaveLength(9);
    expect(screen.getByRole("button", { name: "Verdara, your planet" })).toHaveAttribute("aria-disabled", "true");
  });

  it.each(["/battle/orun", "/battle/nobody"])("leads from %s to the choice of planets", async (address) => {
    await open(address);
    expect(await screen.findByRole("heading", { name: "Choose a planet to fight" })).toBeInTheDocument();
  });
});
