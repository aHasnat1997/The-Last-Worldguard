import { beforeEach, describe, expect, it } from "vitest";

import { selectPlanetLook, usePlayerStore } from "./player-store";

const balance = { food: 100, medicine: 10, money: 200, coins: 5 };

describe("spend", () => {
  beforeEach(() => usePlayerStore.setState({ balance }));

  it("takes the whole price", () => {
    expect(usePlayerStore.getState().spend({ food: 40, money: 200 })).toBe(true);
    expect(usePlayerStore.getState().balance).toEqual({ ...balance, food: 60, money: 0 });
  });

  it("takes nothing when one resource is short", () => {
    expect(usePlayerStore.getState().spend({ food: 40, money: 201 })).toBe(false);
    expect(usePlayerStore.getState().balance).toEqual(balance);
  });
});

describe("selectPlanetLook", () => {
  it("follows the hero until the player picks a look", () => {
    const state = { ...usePlayerStore.getInitialState(), heroId: "gorath" } as const;
    expect(selectPlanetLook(state)).toBe("Agnis");
    expect(selectPlanetLook({ ...state, planetLook: "Himara" })).toBe("Himara");
  });
});
