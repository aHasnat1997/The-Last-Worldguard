import { ResourceList } from "@/components/game/resource-list";
import { Action } from "@/components/ui/action";
import { Tooltip } from "@/components/ui/tooltip";
import { getHeroPath, HERO_SUMMARIES } from "@/lib/data/heroes";
import { HERO_COLORS } from "@/lib/hero-colors";
import { cn } from "@/lib/utils";
import type { Side } from "@/types/hero";
import type { Contender } from "@/types/match";

/** Props for {@link ContenderCard}. */
export interface ContenderCardProps {
  /** The avatar and what their planet puts in. */
  contender: Contender;
  /** The side of the screen. The player is on the left. */
  side: Side;
}

/**
 * One side of the battle: name, planet, level and stake. The name links to
 * the hero's page.
 *
 * @param props - See {@link ContenderCardProps}.
 * @returns The card.
 */
export function ContenderCard({ contender, side }: ContenderCardProps) {
  const { heroId, planet, level, stake } = contender;
  const { name, title } = HERO_SUMMARIES[heroId];

  return (
    <section
      className={cn("flex min-w-0 flex-col gap-1.5", side === "right" && "items-end text-right")}
    >
      <h2>
        <Tooltip text={`Read about ${name}`}>
          <Action
            to={getHeroPath(heroId)}
            className={cn(
              "touch-target block w-fit lettering text-name transition-colors hover:text-white active:text-brass",
              HERO_COLORS[heroId].name,
            )}
          >
            {name}
          </Action>
        </Tooltip>
      </h2>
      <p className="-mt-1.5 text-note font-medium text-brass-light short:hidden">{title}</p>
      <p className="font-medium text-muted">
        {planet}, level {level}. {side === "left" ? "Your" : "Their"} stake:
      </p>
      <ResourceList amounts={stake} className="gap-x-6.5 gap-y-1 text-title short:gap-x-3" />
    </section>
  );
}
