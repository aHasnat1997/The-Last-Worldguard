import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import type { ServerPlayer } from "@/lib/api/player";
import { fakeServer, SERVER_PLAYER } from "@/test/fake-server";

import { PlanetScreen } from "./planet-screen";

const hungry: ServerPlayer = {
  ...SERVER_PLAYER,
  balance: { food: 60, medicine: 0, money: 100, coins: 0 },
  planet: {
    ...SERVER_PLAYER.planet,
    needs: [{ id: "food", value: 20, cost: { food: 50 }, isLow: true }],
  },
};
const fed: ServerPlayer = {
  ...hungry,
  balance: { ...hungry.balance, food: 10 },
  planet: {
    ...hungry.planet,
    needs: [{ id: "food", value: 40, cost: { food: 50 }, isLow: false }],
  },
};

describe("PlanetScreen", () => {
  it("lets nobody fight until the people have food", async () => {
    fakeServer({
      "GET /api/player": () => [200, hungry],
      "POST /api/player/planet/food/improve": () => [200, fed],
    });
    const user = userEvent.setup();
    render(<PlanetScreen />, { wrapper: MemoryRouter });
    const food = await screen.findByRole("button", { name: /Food.*Running low, 20%/ });
    expect(screen.getByRole("button", { name: /Challenge a planet.*need food first/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByRole("button", { name: /Farm.*Level 5.*Need 130 more money/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    );

    await user.click(food);
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Send food?");
    await user.keyboard("{ArrowLeft}{Enter}");
    expect(await screen.findByRole("button", { name: /Food.*40%.*Need 40 more food/ })).toBeVisible();
    expect(screen.getByRole("link", { name: "Challenge a planet" })).toBeVisible();
  });
});
