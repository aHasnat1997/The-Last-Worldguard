import { describe, expect, it } from "vitest";

import { DEFAULT_CHOICES, readChoices } from "./player-choices";
import { usePlayerStore } from "./player-store";

describe("readChoices", () => {
  it("keeps valid choices", () => {
    const saved = { heroId: "jyoti", planetName: "Home", ground: "Nox", planetLook: "storm" };
    expect(readChoices(saved)).toEqual(saved);
  });

  it("replaces anything it does not know", () => {
    const saved = { heroId: "dhruv", planetName: "  ", ground: "toString", planetLook: 7 };
    expect(readChoices(saved)).toEqual(DEFAULT_CHOICES);
    expect(readChoices(null)).toEqual(DEFAULT_CHOICES);
  });
});

describe("usePlayerStore", () => {
  it("keeps the choices in the browser, but not the balance", () => {
    usePlayerStore.getState().chooseHero("himani");
    const saved: unknown = JSON.parse(localStorage.getItem("worldguard-player") ?? "{}");
    expect(saved).toHaveProperty("state", { ...DEFAULT_CHOICES, heroId: "himani" });
  });
});
