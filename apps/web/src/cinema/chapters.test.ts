import { describe, expect, it } from "vitest";

import { getPose, HITS, LEFT_SCRIPT, RIGHT_SCRIPT } from "./acts/fight-script";
import { getProgress } from "./chapters";

describe("getProgress", () => {
  const chapter = { top: 1000, height: 3000 };

  it("is 0 when the chapter fills the window and 1 when it leaves", () => {
    expect(getProgress(chapter, 1000, 1000)).toBe(0);
    expect(getProgress(chapter, 2000, 1000)).toBe(0.5);
    expect(getProgress(chapter, 3000, 1000)).toBe(1);
  });

  it("goes below 0 while the chapter is still coming", () => {
    expect(getProgress(chapter, 0, 1000)).toBe(-0.5);
  });
});

describe("the script of the fight", () => {
  it.each([["left", LEFT_SCRIPT], ["right", RIGHT_SCRIPT]] as const)("keeps the moments of the %s fighter in order", (_side, script) => {
    for (const list of [script.poses, script.x, script.y]) {
      const moments = list.map(([at]) => at);
      expect(moments).toEqual([...moments].sort((one, other) => one - other));
    }
  });

  it("shows the blow in the moment it lands", () => {
    expect(getPose(RIGHT_SCRIPT, HITS[0]?.at ?? 0)).toBe("cross_hit");
    expect(getPose(LEFT_SCRIPT, HITS[1]?.at ?? 0)).toBe("high_kick");
  });

  it("walks at the start, also before the chapter begins", () => {
    expect(getPose(LEFT_SCRIPT, -0.3)).toBe("walk");
  });
});
