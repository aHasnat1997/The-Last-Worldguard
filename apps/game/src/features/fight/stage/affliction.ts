import { HERO_KITS } from "../engine/hero-kits";
import type { HeroId } from "@/types/hero";

import { between, drawLightning, scatter } from "./effects";
import { isTime, type PowerScene } from "./power-scene";
import type { Figure, Tip } from "./puppet";

const PARTS: readonly Tip[] = ["frontHand", "backHand", "frontFoot", "backFoot", "chest"];

/** What still burns, freezes or crackles on a fighter after a power hit them. */
export interface Affliction {
  /** Starts it. */
  start: (heroId: HeroId, steps: number) => void;
  /** Ends it, for a new round. */
  stop: () => void;
  /** Draws it on the victim. */
  update: (scene: PowerScene, figure: Figure) => void;
}

/**
 * Creates the lasting effect on one fighter.
 *
 * @returns The controls.
 */
export function createAffliction(): Affliction {
  let source: HeroId = "ronjoy";
  let left = 0;
  const getPart = ({ tips }: Figure) =>
    tips[PARTS[Math.floor(Math.random() * PARTS.length)] ?? "chest"];

  return {
    start: (heroId, steps) => {
      source = heroId;
      left = Math.max(left, steps);
    },
    stop: () => {
      left = 0;
    },
    update: (scene, figure) => {
      if (left <= 0) return;
      left -= scene.steps;
      const { sprites, graphics } = scene;
      const { style } = HERO_KITS[source];
      if (style === "storm") {
        for (let arc = 0; arc < 2; arc += 1) {
          const [from, to] = [getPart(figure), getPart(figure)];
          drawLightning(graphics, { heroId: source, from, to, width: 4, jitter: 30 });
        }
        if (isTime(scene, 5)) {
          scatter(sprites, source, getPart(figure), { count: 1, speed: 8, size: 0.7 });
        }
      } else if (style === "fire" && isTime(scene, 4)) {
        const part = getPart(figure);
        sprites.add({
          key: `${source}/wisp`,
          x: part.x + between(-20, 20),
          y: part.y,
          vy: between(-5, -2),
          life: 20,
          size: [0.25, 0.55],
          angle: between(-0.8, 0.8),
          mirrored: Math.random() < 0.5,
        });
      } else if (style === "ice" && isTime(scene, 5)) {
        scatter(sprites, source, getPart(figure), { count: 1, speed: 4, size: 0.9 });
      }
    },
  };
}
