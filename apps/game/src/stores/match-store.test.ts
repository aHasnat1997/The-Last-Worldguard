import { beforeEach, describe, expect, it } from "vitest";

import type { Challenge } from "@/types/match";

import { useMatchStore } from "./match-store";
import { usePlayerStore } from "./player-store";

const balance = { food: 10, medicine: 10, money: 10, coins: 10 };
const challenge: Challenge = {
  player: { heroId: "orun", planet: "Verdara", level: 1, stake: { food: 5, money: 7 } },
  opponent: { heroId: "himani", planet: "Himara", level: 1, stake: { food: 5, medicine: 2 } },
  grounds: [
    { planet: "Himara", scenery: "Himara" },
    { planet: "Verdara", scenery: "Verdara" },
  ],
};

describe("finish", () => {
  beforeEach(() => {
    usePlayerStore.setState({ balance });
    useMatchStore.getState().start(challenge);
  });

  it("pays out both stakes for a win, once", () => {
    useMatchStore.getState().finish("won");
    useMatchStore.getState().finish("won");
    expect(usePlayerStore.getState().balance).toEqual({
      food: 20,
      medicine: 12,
      money: 17,
      coins: 10,
    });
  });

  it("pays nothing for a loss, and a loss cannot become a win", () => {
    useMatchStore.getState().finish("lost");
    useMatchStore.getState().finish("won");
    expect(useMatchStore.getState().outcome).toBe("lost");
    expect(usePlayerStore.getState().balance).toEqual(balance);
  });
});
