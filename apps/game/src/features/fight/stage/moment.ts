/** What the stage knows about the moment. */
export interface Moment {
  /** Steps since the fight started. */
  clock: number;
  /** Steps since the last picture. May be a fraction. */
  steps: number;
  /** Share of the next step that has already passed, for smooth movement. */
  ahead: number;
  /** Steps in which everything else has stood still for this fighter's super move, or 0. */
  alone: number;
  /** Whether the fighter has lost the round. */
  isBeaten: boolean;
}
