import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";

import { selectGround, selectPlanetName, usePlayerStore } from "@/stores/player-store";
import { selectIsMuted, useSoundStore } from "@/stores/sound-store";

import { SettingsScreen } from "./settings-screen";

const player = () => usePlayerStore.getState();

describe("SettingsScreen", () => {
  beforeEach(() => {
    usePlayerStore.setState(usePlayerStore.getInitialState());
    render(<SettingsScreen />, { wrapper: MemoryRouter });
  });

  it("chooses a character with the arrow keys, but only on Enter", async () => {
    const user = userEvent.setup();
    await user.keyboard("{ArrowRight}{ArrowDown}");
    expect(player().heroId).toBe("orun");
    await user.keyboard("{Enter}");
    // One to the right and one row of five down.
    expect(player().heroId).toBe("timir");
    expect(screen.getByRole("button", { name: /Timir/, pressed: true })).toBeVisible();
    expect(screen.getByRole("button", { name: /Orun/ })).toHaveAttribute("aria-pressed", "false");
  });

  it("chooses a ground and a planet look", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("tab", { name: "Ground" }));
    expect(screen.getByRole("button", { name: /Verdara/, pressed: true })).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Noctis/ }));
    expect(selectGround(player())).toBe("Noctis");

    await user.click(screen.getByRole("tab", { name: "Look" }));
    await user.click(screen.getByRole("button", { name: /Frozen/ }));
    expect(player().planetLook).toBe("Himara");
  });

  it("renames the planet, refuses an empty name, and can undo it", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("tab", { name: "Planet name" }));
    const field = screen.getByRole("textbox", { name: "Planet name" });

    await user.clear(field);
    expect(screen.getByRole("button", { name: "Save name" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.type(field, "{Enter}");
    expect(selectPlanetName(player())).toBe("Verdara");

    await user.type(field, "  New   Dhaka {Enter}");
    expect(selectPlanetName(player())).toBe("New Dhaka");
    expect(screen.getByRole("status")).toHaveTextContent("Your planet is now called New Dhaka.");

    await user.click(screen.getByRole("button", { name: "Back to Verdara" }));
    expect(field).toHaveValue("Verdara");
    expect(player().planetName).toBeNull();
  });

  it("changes the volume and turns the sound off", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("tab", { name: "Sound" }));
    fireEvent.change(screen.getByRole("slider", { name: "Music" }), { target: { value: "25" } });
    expect(useSoundStore.getState().musicVolume).toBe(0.25);
    await user.click(screen.getByRole("button", { name: "Turn sound off" }));
    expect(selectIsMuted(useSoundStore.getState())).toBe(true);
  });
});
