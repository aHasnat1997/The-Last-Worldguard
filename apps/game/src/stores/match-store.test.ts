import { describe, expect, it } from "vitest";

import type { Challenge } from "@/types/match";

import { useMatchStore } from "./match-store";

const challenge: Challenge = {
  player: { heroId: "orun", planet: "Verdara", level: 1, stake: { food: 5, money: 7 } },
  opponent: { heroId: "himani", planet: "Himara", level: 1, stake: { food: 5, medicine: 2 } },
  grounds: [
    { planet: "Himara", scenery: "Himara" },
    { planet: "Verdara", scenery: "Verdara" },
  ],
};

describe("finish", () => {
  it("ends a fight only once", () => {
    useMatchStore.getState().start(challenge);
    useMatchStore.getState().finish("lost");
    useMatchStore.getState().finish("won");
    expect(useMatchStore.getState().outcome).toBe("lost");
  });
});
