import { describe, expect, it } from "vitest";

import { createBodySpring } from "./body-spring";

describe("createBodySpring", () => {
  it("gives in to a push and settles again", () => {
    const spring = createBodySpring();
    spring.push(0.1);
    expect(spring.update(2)).toBeGreaterThan(0.1);
    expect(Math.abs(spring.update(80))).toBeLessThan(0.001);
  });

  it("reaches its goal however long a picture takes", () => {
    const [smooth, slow] = [createBodySpring(), createBodySpring()];
    for (let picture = 0; picture < 240; picture += 1) smooth.update(0.4, 1);
    slow.update(96, 1);
    expect(smooth.update(1, 1)).toBeCloseTo(1, 2);
    expect(slow.update(1, 1)).toBeCloseTo(1, 2);
  });
});
