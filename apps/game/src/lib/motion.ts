/**
 * Whether the player asked their device for less motion. CSS animations stop by
 * themselves in `styles/index.css`, so only pictures moved by code need this.
 *
 * @returns True when pictures should stand still.
 */
export const wantsLessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
