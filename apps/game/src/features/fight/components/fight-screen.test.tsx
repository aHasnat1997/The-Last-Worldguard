import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";

import { useMatchStore } from "@/stores/match-store";

import { FightScreen } from "./fight-screen";

const stake = { food: 1 };
const pauseTitle = () => screen.findByRole("dialog", { name: "Paused" });

describe("FightScreen", () => {
  beforeEach(() =>
    useMatchStore.getState().start({
      player: { heroId: "rudro", level: 12, stake },
      opponent: { heroId: "tushar", level: 13, stake },
      grounds: ["Nivara", "Zarok"],
    }),
  );

  it("shows both fighters' health on their own side", async () => {
    render(<FightScreen />, { wrapper: MemoryRouter });
    expect(await screen.findByRole("meter", { name: "Rudro's health" })).toHaveAttribute(
      "aria-valuenow",
      "71",
    );
    expect(screen.getByRole("meter", { name: "Tushar's health" })).toHaveAttribute(
      "aria-valuenow",
      "38",
    );
  });

  it("pauses and resumes with Esc, and only leaves after confirming", async () => {
    const user = userEvent.setup();
    render(<FightScreen />, { wrapper: MemoryRouter });
    await screen.findByRole("timer");

    await user.keyboard("{Escape}");
    await pauseTitle();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.keyboard("{Escape}");
    await pauseTitle();
    await user.click(screen.getByRole("button", { name: "Leave fight" }));
    await screen.findByRole("dialog", { name: "Leave the fight?" });
    expect(useMatchStore.getState().outcome).toBeNull();
    await user.click(screen.getByRole("button", { name: "Leave and lose" }));
    expect(useMatchStore.getState().outcome).toBe("lost");
  });

  it("explains itself without a fight", () => {
    useMatchStore.setState({ challenge: null });
    render(<FightScreen />, { wrapper: MemoryRouter });
    expect(screen.getByRole("link", { name: "See the challenge" })).toBeInTheDocument();
  });
});
