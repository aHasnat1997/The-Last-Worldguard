import { describe, expect, it } from "vitest";

import { getMoveClip } from "./clip-table";

describe("getMoveClip", () => {
  it("gives a style its own powers", () => {
    expect(getMoveClip("ronjoy", "rush")).toBe("attack_rush");
    expect(getMoveClip("ronjoy", "super")).toBe("ultimate_attack");
    expect(getMoveClip("surjo", "rush")).toBe("attack_pierce");
    expect(getMoveClip("surjo", "super")).toBe("ultimate_beam");
    expect(getMoveClip("himani", "rush")).toBe("attack_slide");
    expect(getMoveClip("himani", "rising")).toBe("attack_eruption");
    expect(getMoveClip("himani", "super")).toBe("ultimate_wave");
  });

  it("shares everything else", () => {
    expect(getMoveClip("surjo", "shot")).toBe(getMoveClip("ronjoy", "shot"));
    expect(getMoveClip("surjo", "lightPunch")).toBe("attack_light");
  });
});
