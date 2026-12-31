/** How a body answers to a push: it swings back and settles after about a quarter of a second. */
const STIFFNESS = 0.12;
const DAMPING = 0.72;

/** A value that is pushed away from 0 and swings back. */
export interface BodySpring {
  /** Pushes it. */
  push: (speed: number) => void;
  /**
   * Moves it on.
   *
   * @param steps - Steps since the last picture. May be a fraction.
   * @param goal - Where it wants to rest.
   * @returns Where it is now.
   */
  update: (steps: number, goal?: number) => number;
}

/**
 * Creates a spring. It gives drawings weight between two poses: a body leans
 * into a run and gives in to a blow.
 *
 * @returns The spring, at rest.
 */
export function createBodySpring(): BodySpring {
  let value = 0;
  let speed = 0;
  return {
    push: (amount) => {
      speed += amount;
    },
    update: (steps, goal = 0) => {
      // In parts of at most one step, because larger ones would make it explode.
      for (let left = steps; left > 0; left -= 1) {
        const part = Math.min(1, left);
        speed = (speed + (goal - value) * STIFFNESS * part) * DAMPING ** part;
        value += speed * part;
      }
      return value;
    },
  };
}
