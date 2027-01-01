import { HERO_IDS, HERO_SUMMARIES, type HeroId } from "@The-Last-Worldguard/characters/lore";

import { GAME_DESCRIPTION, GAME_NAME, GAME_URL } from "./site";

/** A description for search engines, in the words of schema.org. */
export type Schema = Record<string, unknown>;

/** A question that players ask, and the answer. */
export interface Question {
  /** The question. */
  question: string;
  /** The answer, which the page must show as well. */
  answer: string;
}

/**
 * Describes the game. Only things that are true and can be seen on the site:
 * search engines punish invented ratings.
 *
 * @param site - The address of the website.
 * @param picture - The address of a picture of the game.
 * @returns The description.
 */
export function describeGame(site: URL, picture: string): Schema {
  return {
    "@type": ["VideoGame", "WebApplication"],
    "@id": `${site.href}#game`,
    name: GAME_NAME,
    url: site.href,
    description: GAME_DESCRIPTION,
    image: picture,
    genre: ["Fighting game", "Action game"],
    gamePlatform: ["Web browser", "PC", "Mobile"],
    playMode: ["SinglePlayer", "MultiPlayer"],
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires a modern browser with JavaScript",
    inLanguage: "en",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    potentialAction: { "@type": "PlayAction", target: `${GAME_URL}/` },
    character: HERO_IDS.map((id) => describeHero(site, id)),
  };
}

/**
 * Describes a hero.
 *
 * @param site - The address of the website.
 * @param id - The hero.
 * @returns The description.
 */
export function describeHero(site: URL, id: HeroId): Schema {
  const { name, title } = HERO_SUMMARIES[id];
  return { "@type": "Person", name, description: title, url: new URL(`/heroes/${id}/`, site).href };
}

/**
 * Describes the website, so that search engines show its name.
 *
 * @param site - The address of the website.
 * @returns The description.
 */
export function describeSite(site: URL): Schema {
  return { "@type": "WebSite", "@id": `${site.href}#site`, name: GAME_NAME, url: site.href, inLanguage: "en" };
}

/**
 * Describes where a page is, which search engines show above its title.
 *
 * @param site - The address of the website.
 * @param steps - The pages from the top to this one.
 * @returns The description.
 */
export function describePath(site: URL, steps: readonly { name: string; path: string }[]): Schema {
  return {
    "@type": "BreadcrumbList",
    itemListElement: steps.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: new URL(path, site).href,
    })),
  };
}

/**
 * Describes questions and answers.
 *
 * @param questions - The questions on the page.
 * @returns The description.
 */
export function describeQuestions(questions: readonly Question[]): Schema {
  return {
    "@type": "FAQPage",
    mainEntity: questions.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}
