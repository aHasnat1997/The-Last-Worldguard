import { afterEach, describe, expect, it } from "vitest";

import type { Control } from "../engine/types";
import { createPlayerControls, type PlayerControls } from "./keyboard";

let controls: PlayerControls;

/**
 * Presses and releases one key.
 *
 * @param code - The key's position on the keyboard.
 * @returns The controls it triggered.
 */
function tap(code: string): string[] {
  window.dispatchEvent(new KeyboardEvent("keydown", { code }));
  window.dispatchEvent(new KeyboardEvent("keyup", { code }));
  return Object.entries(controls.read()).flatMap(([control, isHeld]) => (isHeld ? control : []));
}

describe("createPlayerControls", () => {
  afterEach(() => controls.destroy());

  it.each<[string, Control]>([
    ["ArrowLeft", "left"],
    ["ArrowRight", "right"],
    ["ArrowUp", "up"],
    ["ArrowDown", "down"],
    ["KeyQ", "lightPunch"],
    ["KeyW", "heavyPunch"],
    ["KeyE", "super"],
    ["KeyA", "lightKick"],
    ["KeyS", "heavyKick"],
    ["KeyD", "power"],
  ])("turns %s into %s", (code, control) => {
    controls = createPlayerControls(() => true);
    expect(tap(code)).toEqual([control]);
  });

  it("ignores the keys while a menu is open", () => {
    controls = createPlayerControls(() => false);
    expect(tap("KeyQ")).toEqual([]);
  });
});
