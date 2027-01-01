import type { PowerId } from "@The-Last-Worldguard/characters/lore";

import type { Question } from "./schema";

/** One control, with a keyboard and on a touch screen. */
export interface Control {
  /** What happens. */
  action: string;
  /** The keys. */
  keys: string;
  /** What to do on a touch screen. */
  touch: string;
}

/**
 * The controls, as on the page "How to fight" in the game. They must match
 * `apps/game/src/features/fight/data/instructions.ts`.
 */
export const CONTROLS: readonly Control[] = [
  { action: "Walk", keys: "← →", touch: "Left thumb pad" },
  { action: "Jump and crouch", keys: "↑ ↓", touch: "Pad up and down" },
  { action: "Light and heavy punch", keys: "Q W", touch: "Punch, Punch+" },
  { action: "Light and heavy kick", keys: "A S", touch: "Kick, Kick+" },
  { action: "Power", keys: "D", touch: "Power" },
  { action: "Super, with full power", keys: "E", touch: "Super" },
  { action: "Guard", keys: "Hold back", touch: "Hold back" },
  { action: "Dash", keys: "Tap forward twice", touch: "Push forward twice" },
  { action: "Throw, up close", keys: "Q + A", touch: "Punch + Kick" },
  { action: "Uppercut", keys: "↓ + W", touch: "Down + Punch+" },
  { action: "Sweep", keys: "↓ + S", touch: "Down + Kick+" },
];

/** What each kind of power does, and how to use it. The order is that of the pages. */
export const POWER_KINDS: readonly { id: PowerId; kind: string; keys: string; text: string }[] = [
  { id: "shot", kind: "Shot", keys: "D", text: "Strikes from far away." },
  { id: "rush", kind: "Rush", keys: "Forward + D", text: "Closes the distance in one leap." },
  { id: "rising", kind: "Rising", keys: "Down + D", text: "Catches whoever comes from above." },
  { id: "super", kind: "Super", keys: "E with full power", text: "Everything at once. Only when the power bar is full." },
];

/** What people ask before they play. */
export const QUESTIONS: readonly Question[] = [
  {
    question: "Is The Last Worldguard free?",
    answer: "Yes. All ten heroes and all ten planets are there from the start. You only need a free account, which keeps your planet and your progress.",
  },
  {
    question: "Do I have to download anything?",
    answer: "No. It is a browser game: open the page, sign up and fight. If you like, your browser can also install it like an app.",
  },
  {
    question: "Can I play against a friend online?",
    answer: "Yes. Open Multiplayer and enter your friend's email address. When they are online and accept, both of you are in the same fight. Friendly fights cost no stake.",
  },
  {
    question: "Does it work on a phone?",
    answer: "Yes. On touch screens the game shows a thumb pad and buttons. Hold the phone sideways to see more of the battleground.",
  },
  {
    question: "How do I win a fight?",
    answer: "Win two rounds. The first round is on the challenger's planet and the second on the opponent's. If both of you win one, the last round is fought on Umbra, in the dark between all planets.",
  },
  {
    question: "What happens when I lose a battle?",
    answer: "The other planet takes the stake, and nothing else. Your people keep their homes, and your avatar lives to fight again.",
  },
];
