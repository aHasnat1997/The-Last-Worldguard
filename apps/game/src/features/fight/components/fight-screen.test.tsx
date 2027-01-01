import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useMatchStore } from "@/stores/match-store";
import { selectIsMuted, useSoundStore } from "@/stores/sound-store";

import type { Stage, StageOptions } from "../stage/create-stage";
import type { FightStatus } from "../types";
import { FightScreen } from "./fight-screen";

const { stage, start } = vi.hoisted(() => {
  const stage = { setPaused: vi.fn(), press: vi.fn(), destroy: vi.fn() };
  return { stage, start: vi.fn<(options: StageOptions) => Stage>(() => stage) };
});
// jsdom cannot draw, so the real stage is only tested in a browser.
vi.mock("../stage/create-stage", () => ({ prepareStage: () => Promise.resolve(start) }));

const STATUS: FightStatus = {
  round: 1,
  secondsLeft: 42,
  hits: 3,
  message: "Fight!",
  fighters: {
    left: { health: 71, previousHealth: 71, power: 100, roundsWon: 0 },
    right: { health: 38, previousHealth: 54, power: 46, roundsWon: 0 },
  },
};
const stake = { food: 1 };
const pauseTitle = () => screen.findByRole("dialog", { name: "Paused" });

/**
 * Opens the screen and lets the stage report a moment of the fight.
 *
 * @returns What the screen gave to the stage.
 */
async function openFight(): Promise<StageOptions> {
  render(<FightScreen />, { wrapper: MemoryRouter });
  await vi.waitFor(() => expect(start).toHaveBeenCalled());
  const options = start.mock.lastCall?.[0];
  if (!options) throw new Error("The stage was not started.");
  act(() => options.onStatus(STATUS));
  return options;
}

describe("FightScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useSoundStore.setState(useSoundStore.getInitialState());
    useMatchStore.getState().start({
      player: { heroId: "orun", planet: "Verdara", level: 12, stake },
      opponent: { heroId: "himani", planet: "Himara", level: 13, stake },
      grounds: [
        { planet: "Himara", scenery: "Himara" },
        { planet: "Verdara", scenery: "Verdara" },
      ],
    });
  });

  it("shows what the stage reports", async () => {
    await openFight();
    const getHealth = (name: string) => screen.getByRole("meter", { name: `${name}'s health` });
    expect(getHealth("Orun")).toHaveAttribute("aria-valuenow", "71");
    expect(getHealth("Himani")).toHaveAttribute("aria-valuenow", "38");
    expect(screen.getByRole("status")).toHaveTextContent("Fight!");
  });

  it("pauses and resumes with Esc, and only leaves after confirming", async () => {
    const user = userEvent.setup();
    await openFight();

    await user.keyboard("{Escape}");
    await pauseTitle();
    expect(stage.setPaused).toHaveBeenLastCalledWith(true);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(stage.setPaused).toHaveBeenLastCalledWith(false);

    await user.keyboard("{Escape}");
    await pauseTitle();
    await user.click(screen.getByRole("button", { name: "Leave fight" }));
    await screen.findByRole("dialog", { name: "Leave the fight?" });
    expect(useMatchStore.getState().outcome).toBeNull();
    await user.click(screen.getByRole("button", { name: "Leave and lose" }));
    expect(useMatchStore.getState().outcome).toBe("lost");
    expect(stage.destroy).toHaveBeenCalled();
  });

  it("turns the sound off, keeps the focus there and remembers it", async () => {
    const user = userEvent.setup();
    await openFight();
    await user.keyboard("{Escape}");
    await pauseTitle();
    await user.click(screen.getByRole("button", { name: "Turn sound off" }));
    expect(selectIsMuted(useSoundStore.getState())).toBe(true);
    expect(screen.getByRole("button", { name: "Turn sound on" })).toHaveFocus();
    expect(localStorage.getItem("sound")).toContain('"isMusicOn":false,"areEffectsOn":false');
  });

  it("lists the hero's own powers", async () => {
    const user = userEvent.setup();
    await openFight();
    await user.keyboard("{Escape}");
    await pauseTitle();
    await user.click(screen.getByRole("button", { name: "Moves" }));
    expect(await screen.findByText("Sunseed")).toBeInTheDocument();
  });

  it("ends when the stage decides the fight", async () => {
    const { onFinish } = await openFight();
    act(() => onFinish("won"));
    expect(useMatchStore.getState().outcome).toBe("won");
    expect(stage.destroy).toHaveBeenCalled();
  });

  it("explains itself without a fight", () => {
    useMatchStore.setState({ challenge: null });
    render(<FightScreen />, { wrapper: MemoryRouter });
    expect(screen.getByRole("link", { name: "Choose a planet" })).toBeInTheDocument();
  });
});
