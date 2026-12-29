import { useParams } from "react-router";

import { MessageScreen } from "@/components/game/message-screen";
import { isHeroId } from "@/lib/data/heroes";

import { HeroPage } from "./hero-page";

/**
 * Shows the hero named in the address.
 *
 * @returns The screen.
 */
export function HeroScreen() {
  const { heroId = "" } = useParams();

  return isHeroId(heroId) ? (
    <HeroPage heroId={heroId} />
  ) : (
    <MessageScreen title="Unknown hero" description="No planet has a hero with this name." />
  );
}
