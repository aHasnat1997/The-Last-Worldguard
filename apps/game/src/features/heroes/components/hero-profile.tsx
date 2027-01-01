import { HERO_SUMMARIES } from "@/lib/data/heroes";

import type { Hero } from "../types";

/** Props for {@link HeroProfile}. */
export interface HeroProfileProps {
  /** The hero to describe. */
  hero: Hero;
}

/**
 * Who the hero is: name, story, traits and colors.
 *
 * @param props - See {@link HeroProfileProps}.
 * @returns The left column of the page.
 */
export function HeroProfile({ hero }: HeroProfileProps) {
  const { name, title, planet, quote } = HERO_SUMMARIES[hero.id];

  return (
    <section className="relative col-start-1 row-span-full flex flex-col font-medium max-sm:-order-2">
      <h1 className="text-hero font-extrabold uppercase">{name}</h1>
      <p className="mt-1 text-body text-brass-light">{title}</p>
      <p className="text-note text-muted">Worldguard of {planet}</p>
      <p className="mt-3.5 text-note max-md:max-w-60 max-sm:max-w-none short:mt-1.5 short:mb-5">{hero.story}</p>
      <p className="mt-2.5 mb-6 text-note text-brass-light short:hidden">“{quote}”</p>
      <dl className="mt-auto w-82.5 bg-ink px-4.5 pt-3.5 pb-4 text-note text-white short:py-1.5">
        {hero.traits.map(({ label, value }) => (
          <div key={label} className="flex gap-3.5 leading-8 short:leading-7">
            <dt className="w-23 shrink-0 font-extrabold">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div role="img" aria-label={`${name}’s colors`} className="mt-9 flex short:mt-3">
        {hero.palette.map((color) => (
          <span key={color} className="h-8.5 w-13.75 short:h-5" style={{ background: color }} />
        ))}
      </div>
    </section>
  );
}
