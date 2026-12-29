import { describe, expect, it } from "vitest";

import { describeShortfall, getShortfall } from "./affordability";

const balance = { food: 100, medicine: 10, money: 200, coins: 0 };

describe("affordability", () => {
  it("finds nothing missing when the balance covers the cost exactly", () => {
    const shortfall = getShortfall({ food: 100, money: 200 }, balance);
    expect(shortfall).toEqual({});
    expect(describeShortfall(shortfall)).toBeUndefined();
  });

  it("names every missing resource and amount", () => {
    const shortfall = getShortfall({ food: 50, medicine: 15, money: 1700 }, balance);
    expect(shortfall).toEqual({ medicine: 5, money: 1500 });
    expect(describeShortfall(shortfall)).toBe("Need 5 more medicine and 1,500 more money");
  });
});
