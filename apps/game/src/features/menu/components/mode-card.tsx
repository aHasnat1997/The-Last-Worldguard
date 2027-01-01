import { GroundImage } from "@/components/game/ground-image";
import { HeroImage } from "@/components/game/hero-image";
import { Action } from "@/components/ui/action";
import type { MenuItemProps } from "@/hooks/use-menu-navigation";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { cn } from "@/lib/utils";
import type { HeroId } from "@/types/hero";

/** Props for {@link ModeCard}. */
export interface ModeCardProps {
  /** Connects the card to the screen's selection. */
  item: MenuItemProps;
  /** The name of the mode. */
  title: string;
  /** What the player does in it. */
  description: string;
  /** The hero on the card, in front of their planet. */
  heroId: HeroId;
  /** The route it opens. Without one the mode is announced, but cannot be played yet. */
  to?: string | undefined;
}

/**
 * One way to play, as a large slanted picture. A mode that is not ready is gray
 * and says "Upcoming".
 *
 * @param props - See {@link ModeCardProps}.
 * @returns A link, or a disabled button for a mode that is not ready.
 */
export function ModeCard({ item, title, description, heroId, to }: ModeCardProps) {
  const isReady = to !== undefined;

  return (
    <Action
      {...item}
      to={to}
      disabled={!isReady}
      className="group relative isolate flex min-h-60 flex-col justify-end text-left data-disabled:cursor-not-allowed focus-visible:outline-none short:min-h-0"
    >
      <span className="absolute inset-0 -z-10 -skew-x-5 overflow-hidden border-4 border-ink transition-colors group-focus-visible:border-white group-data-selected:border-accent-light group-data-disabled:group-data-selected:border-muted">
        {/* Leans back, so that the world inside the window stands upright. */}
        <span className={cn("absolute inset-y-0 -inset-x-1/6 skew-x-5", !isReady && "brightness-60 grayscale")}>
          <GroundImage planet={HERO_SUMMARIES[heroId].planet} />
          <HeroImage
            heroId={heroId}
            alt=""
            className="absolute top-3 left-1/2 h-auto w-3/4 max-w-none -translate-x-1/2 transition-transform duration-500 group-data-selected:scale-105"
          />
        </span>
        <span className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-ink from-25% to-transparent" />
      </span>
      {!isReady && (
        <span className="absolute top-5 right-8 slant-surface px-6 py-1 text-heading font-extrabold text-ink uppercase [--surface:var(--color-brass)] short:top-2 short:text-body">
          Upcoming
        </span>
      )}
      <span className="px-9 pb-6 max-md:px-6 short:pb-3">
        <span className="block origin-bottom-left lettering text-banner text-accent-glow group-data-disabled:text-muted short:text-name max-md:portrait:text-title">
          {title}
        </span>
        <span className="mt-1 block text-heading font-medium short:text-body">{description}</span>
      </span>
    </Action>
  );
}
