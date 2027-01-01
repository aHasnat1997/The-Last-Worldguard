import { describe, expect, it } from "vitest";

import { selectFightBlock, selectPlanetLook, usePlayerStore } from "./player-store";

const initial = usePlayerStore.getInitialState();

describe("selectPlanetLook", () => {
  it("follows the hero until the player picks a look", () => {
    const state = { ...initial, heroId: "gorath" } as const;
    expect(selectPlanetLook(state)).toBe("Agnis");
    expect(selectPlanetLook({ ...state, planetLook: "Himara" })).toBe("Himara");
  });
});

describe("selectFightBlock", () => {
  it.each([
    [[], undefined],
    [["food"], "Your people need food first"],
    [["health"], "Your people need care first"],
    [["food", "health"], "Your people need food and care first"],
  ] as const)("explains %j", (lowNeeds, reason) => {
    expect(selectFightBlock({ ...initial, lowNeeds })).toBe(reason);
  });
});
