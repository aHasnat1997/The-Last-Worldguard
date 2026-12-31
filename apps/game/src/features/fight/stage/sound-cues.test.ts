import { describe, expect, it } from "vitest";

import { NO_CONTROLS } from "../engine/input";
import { createMatch, stepMatch } from "../engine/match";
import type { FightEvent } from "../engine/types";
import { listCues } from "./sound-cues";

const create = () =>
  createMatch({ heroes: { left: "gorath", right: "kallista" }, skill: 0.5, seed: 1 });
const listEffects = (...events: FightEvent[]) => {
  const match = create();
  return listCues(match, events).map(({ effect }) => effect);
};

describe("listCues", () => {
  it("announces the round and then the fight, once each", () => {
    const match = create();
    const effects: string[] = [];
    while (match.phase === "intro") {
      effects.push(...listCues(match, stepMatch(match, NO_CONTROLS)).map(({ effect }) => effect));
    }
    expect(effects).toEqual(["round-start", "fight"]);
  });

  it("gives powers the sound of the hero's element", () => {
    const hit = { type: "hit", x: 800, y: 200, weight: "power", by: "left" } as const;
    expect(listEffects({ ...hit, heroId: "gorath" })).toEqual(["hit-power", "fire-burst"]);
    expect(listEffects({ ...hit, heroId: "kallista" })).toEqual(["hit-power", "storm-burst"]);
    expect(listEffects({ ...hit, heroId: "gorath", weight: "light" })).toEqual(["hit-light"]);
  });

  it("makes strong heroes sound deeper than light ones", () => {
    const [strong, light] = (["left", "right"] as const).map(
      (side) => listCues(create(), [{ type: "swing", side, moveId: "heavyPunch" }])[0]?.rate ?? 0,
    );
    expect(strong).toBeLessThan(light ?? 0);
  });

  it("lets the super move sound when time goes on", () => {
    const [start, release] = listCues(create(), [{ type: "super", side: "left", moveId: "super" }]);
    expect(start?.delay).toBeUndefined();
    expect(release?.effect).toBe("fire-super");
    expect(release?.delay).toBeGreaterThan(30);
  });
});
