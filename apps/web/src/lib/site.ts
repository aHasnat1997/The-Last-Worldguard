const PLACEHOLDER = "https://game.invalid";
const LOCAL_GAME = "http://localhost:5173";

/** The name of the game. */
export const GAME_NAME = "The Last Worldguard";

/**
 * Where the game itself runs, without "/" at the end. In the image this is a
 * placeholder, and `docker-entry.sh` puts the real address in its place.
 */
export const GAME_URL = process.env.GAME_URL ?? (import.meta.env.DEV ? LOCAL_GAME : PLACEHOLDER);

/** What search engines and shared links say about the whole game. */
export const GAME_DESCRIPTION =
  "Play The Last Worldguard, a free fighting game in your browser. Ten hand-painted heroes, ten planets, solo battles and online 1v1 with friends. No download.";

/** The pages in the bar at the top. */
export const NAV_LINKS = [
  { label: "Heroes", path: "/heroes/" },
  { label: "How to play", path: "/how-to-play/" },
] as const;
