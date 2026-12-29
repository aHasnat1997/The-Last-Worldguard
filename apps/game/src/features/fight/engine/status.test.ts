import { describe, expect, it } from "vitest";

import { NO_CONTROLS } from "./input";
import { createMatch, stepMatch } from "./match";
import { getStatus } from "./status";

const newMatch = () =>
  createMatch({ heroes: { left: "ronjoy", right: "himani" }, skill: 0, seed: 1 });

describe("getStatus", () => {
  it("announces the round and then the start", () => {
    const match = newMatch();
    expect(getStatus(match)).toMatchObject({ message: "Round 1", secondsLeft: 60 });
    while (match.phase === "intro") stepMatch(match, NO_CONTROLS);
    expect(getStatus(match).message).toBe("Fight!");
  });

  it("names the winner after a knockout", () => {
    const match = newMatch();
    match.phase = "knockout";
    match.roundWinner = "right";
    match.fighters.right.health = 40;
    match.age = 0;
    expect(getStatus(match).message).toBe("K.O.");
    match.age = 100;
    expect(getStatus(match).message).toBe("Himani wins");
  });

  it("never shows a living fighter without health", () => {
    const match = newMatch();
    match.fighters.left.health = 0.2;
    expect(getStatus(match).fighters.left.health).toBe(1);
  });
});
