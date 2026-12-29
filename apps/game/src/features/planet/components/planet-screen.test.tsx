import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { usePlayerStore } from "@/stores/player-store";

import { PlanetScreen } from "./planet-screen";

describe("PlanetScreen", () => {
  it("spends after confirming, then says what is missing for the next level", async () => {
    usePlayerStore.setState({ balance: { food: 320, medicine: 60, money: 400, coins: 0 } });
    const user = userEvent.setup();
    render(<PlanetScreen />, { wrapper: MemoryRouter });

    const battleground = await screen.findByRole("button", { name: /Battleground/ });
    expect(battleground).toHaveAccessibleName(/Need 400 more money/);
    await user.click(battleground);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Farm/ }));
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Upgrade Farm to level 3?");
    await user.keyboard("{ArrowLeft}{Enter}");

    const farm = await screen.findByRole("button", { name: /Farm.*Level 3.*Need 475 more money/ });
    expect(farm).toHaveAttribute("aria-disabled", "true");
    expect(usePlayerStore.getState().balance.money).toBe(50);
  });
});
