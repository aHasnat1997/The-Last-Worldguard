import type { ReactNode } from "react";

import { HeroImage } from "@/components/game/hero-image";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { HERO_COLORS } from "@/lib/hero-colors";
import { cn } from "@/lib/utils";
import type { HeroId } from "@/types/hero";

/** Props for {@link HeroShowcase}. */
export interface HeroShowcaseProps {
  /** The hero to show. */
  heroId: HeroId;
  /** The large text on the name plate. The hero's name if left out. */
  title?: string;
  /** One line under the title. */
  caption: string;
  /** Shows the hero from close by with centered text, for a big moment. */
  closeUp?: boolean;
  /** The title's element. Use "p" when the screen already has a main heading. */
  titleAs?: "h1" | "p";
  /** Extra content on the name plate, such as a link. */
  children?: ReactNode;
}

/**
 * A hero standing in front of a slanted panel, above a name plate. It stays in
 * view while the rest of the screen scrolls.
 *
 * @param props - See {@link HeroShowcaseProps}.
 * @returns The showcase.
 * @example
 * <HeroShowcase heroId="ronjoy" caption="Worldguard of Zarok, level 12" />
 */
export function HeroShowcase({
  heroId,
  title,
  caption,
  closeUp = false,
  titleAs: Title = "h1",
  children,
}: HeroShowcaseProps) {
  const { name } = HERO_SUMMARIES[heroId];

  return (
    <section
      className={cn(
        "relative isolate flex h-120 flex-col justify-end overflow-y-clip sm:sticky sm:top-0 sm:h-svh",
        closeUp && "text-center",
      )}
    >
      <div
        className={cn(
          "absolute -inset-y-5 -z-10 mist [--mist-width:75%] -skew-x-5 border-x-8 border-ink",
          closeUp ? "inset-x-1/6" : "right-1/9 left-1/7",
          HERO_COLORS[heroId].background,
        )}
      />
      <HeroImage
        heroId={heroId}
        alt={closeUp ? `${name}, the winner` : `${name} in fighting stance`}
        className={
          closeUp
            ? "absolute -top-5.5 left-1/2 w-210 max-w-none -translate-x-1/2 max-md:w-150"
            : "-mb-2.5 min-h-0 w-full flex-1 object-contain object-bottom px-4 pt-1"
        }
      />
      <div
        className={cn(
          "relative flex flex-wrap items-center gap-x-4 bg-panel pt-2",
          closeUp
            ? "mb-11.5 justify-center pb-3.5 short:mb-5"
            : "mb-5.5 justify-between pr-6 pb-2 pl-15 max-md:pl-6",
        )}
      >
        <div>
          <Title className="lettering text-name text-brass">{title ?? name}</Title>
          <p className="font-medium">{caption}</p>
        </div>
        {children}
      </div>
    </section>
  );
}
