import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";

import { useMatchStore } from "@/stores/match-store";
import { usePlayerStore } from "@/stores/player-store";
import { fakeServer, SERVER_PLAYER } from "@/test/fake-server";

import { BattleScreen } from "./battle-screen";
import { VersusScreen } from "./versus-screen";

const stake = { food: 120, medicine: 40, money: 500 };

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
    fakeServer({
      "GET /api/opponents": () => [200, { level: 1, stake, opponentStake: stake, opponents: [] }],
      "POST /api/battles": () => [
        201,
        {
          battle: { id: 1, playerLevel: 1, opponentLevel: 3, stake, opponentStake: stake },
          player: SERVER_PLAYER,
        },
      ],
    });
    useMatchStore.setState({ challenge: null, outcome: null });
    usePlayerStore.setState({
      heroId: "orun",
      planetName: null,
      ground: null,
      lowNeeds: [],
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

  it("leads to the planet when the people are too hungry to fight", async () => {
    usePlayerStore.setState({ lowNeeds: ["food"] });
    await open("/battle/timir");
    expect(await screen.findByRole("button", { name: /^Fight.*need food first/ })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("link", { name: "My planet" })).toHaveAttribute("href", "/planet");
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
