import { describe, expect, it } from "vitest";

import { DEFAULT_CHOICES, readChoices } from "./player-choices";
import { usePlayerStore } from "./player-store";

describe("readChoices", () => {
  it("keeps valid choices", () => {
    const saved = { heroId: "aurelia", planetName: "Home", ground: "Noctis", planetLook: "Vajra" };
    expect(readChoices(saved)).toEqual(saved);
  });

  it("gives a player whose hero is gone the one who took over", () => {
    expect(readChoices({ heroId: "ronjoy" }).heroId).toBe("gorath");
    expect(readChoices({ heroId: "surjo" }).heroId).toBe("orun");
  });

  it("keeps a ground whose planet is called something else today", () => {
    expect(readChoices({ ground: "Zarok" }).ground).toBe("Agnis");
    expect(readChoices({ ground: "Nox" }).ground).toBe("Noctis");
    expect(readChoices({ ground: "Nivara" }).ground).toBe("Himara");
  });

  it("finds the closest look for one that is gone", () => {
    expect(readChoices({ planetLook: "frozen" }).planetLook).toBe("Himara");
    // The look everybody started with, so it was hardly ever a choice.
    expect(readChoices({ planetLook: "city" }).planetLook).toBeNull();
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
