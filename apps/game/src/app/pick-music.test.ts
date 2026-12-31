import { describe, expect, it } from "vitest";

import type { Challenge } from "@/types/match";

import { pickMusic } from "./pick-music";

const challenge: Challenge = {
  player: { heroId: "orun", planet: "Verdara", level: 1, stake: {} },
  opponent: { heroId: "himani", planet: "Himara", level: 1, stake: {} },
  grounds: [],
};

describe("pickMusic", () => {
  it("plays the theme in the menus, also after a fight", () => {
    expect(pickMusic("/", { challenge: null, outcome: null })).toBe("theme");
    expect(pickMusic("/battle", { challenge, outcome: "lost" })).toBe("theme");
  });

  it("leaves a running fight alone and then plays its ending", () => {
    expect(pickMusic("/fight", { challenge, outcome: null })).toBeNull();
    expect(pickMusic("/fight", { challenge, outcome: "won" })).toBe("won");
    expect(pickMusic("/result", { challenge, outcome: "lost" })).toBe("lost");
  });

  it("plays the theme when a fight page is opened without a fight", () => {
    expect(pickMusic("/fight", { challenge: null, outcome: null })).toBe("theme");
  });
});
