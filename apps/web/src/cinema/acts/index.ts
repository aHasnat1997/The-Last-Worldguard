import type { SceneData } from "@/lib/scene-data";

import type { Act, ActTools } from "../act";
import { BirthAct } from "./birth";
import { DawnAct } from "./dawn";
import { FightAct } from "./fight";
import { GalaxyAct } from "./galaxy";
import { HeroAct } from "./hero";
import { OpeningAct } from "./opening";
import { PortraitAct } from "./portrait";

/**
 * Builds the scene that a page asks for.
 *
 * @param data - What the page wrote down.
 * @param tools - Loads the pictures.
 * @returns The scene. Its pictures may still be on their way.
 */
export function createAct(data: SceneData, tools: ActTools): Act {
  switch (data.kind) {
    case "opening":
      return new OpeningAct(data, tools);
    case "galaxy":
      return new GalaxyAct(data, tools);
    case "birth":
      return new BirthAct(data, tools);
    case "fight":
      return new FightAct(data, tools);
    case "hero":
      return new HeroAct(data, tools);
    case "portrait":
      return new PortraitAct(data, tools);
    case "dawn":
      return new DawnAct(data, tools);
  }
}
