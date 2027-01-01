/** The avatar's progress towards the next level. */
export interface Progress {
  /** The current level. */
  level: number;
  /** Experience gained in this level. */
  experience: number;
  /** Experience needed for the next level. */
  goal: number;
}
