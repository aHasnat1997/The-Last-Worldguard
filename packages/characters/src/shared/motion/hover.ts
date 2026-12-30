import type { Foot } from "../../pose";
import type { RigSpec } from "../../rig-spec";
import { getSpin, REFERENCE, type Footing, type Stance } from "./body";
import type { SourcePose } from "./source-clip";

/** The reference fighter who stands ready: height of the hips and lean of the back. */
const READY = { height: 158, lean: 12 };
/** Room between the hem and the ground, in units of the drawing. */
const FLOAT = 20;
/** The hem trails by this much for each degree of lean, and by no more than `max` degrees. */
const TRAIL = { perLean: 1, max: 34 };
/** A gown close to the ground folds to this share of its length. What is left lies behind. */
const MIN_FOLD = 0.8;
/** Below this share of the normal height the gown always lies behind the body. */
const LOW = 0.75;
/** Share of the lift of a foot that a gown follows, because it cannot pull up its knees. */
export const GOWN_TUCK = 0.3;

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

/**
 * Finds how a gown hangs: straight down at rest, behind a body that leans into
 * its way, and folded or on the side when the ground is close.
 *
 * @param share - Height of the hips, compared with the length of the gown.
 * @param lean - Lean of the upper body in degrees.
 * @param spin - Turn of the whole body in degrees. A falling gown stays in line with it.
 * @returns Its angle, positive forwards and in radians, and the share of its length.
 */
function hang(share: number, lean: number, spin: number): { angle: number; fold: number } {
  const loose = lean === 0 ? 1 : 1 - spin / lean;
  const trail = Math.min(TRAIL.max, Math.max(-TRAIL.max, (READY.lean - lean) * TRAIL.perLean));
  const angle = toRadians(trail * loose);
  const down = Math.cos(angle - toRadians(spin));
  if (down <= share) return { angle, fold: 1 };
  if (spin !== 0) return { angle, fold: share / down };
  const fold = Math.max(MIN_FOLD, Math.sqrt(share / down));
  const side = angle > 0 && share > LOW ? 1 : -1;
  return { angle: side * Math.acos(Math.min(1, share / fold)), fold };
}

/**
 * Creates the footing of a character without legs, who floats above the ground
 * in a gown or on smoke. Their height follows the reference in shares, so they
 * duck as low as others and still lie flat after a fall.
 *
 * @param spec - The character.
 * @param length - Length of the gown.
 * @returns The footing.
 */
export function createHover({ pelvis, ankles }: RigSpec, length: number): Footing {
  const scale = length / (REFERENCE.leg + REFERENCE.ankle);
  const across = ankles.front.x - pelvis.x;
  const place = (source: SourcePose, lean: number): Stance => {
    const share =
      (Math.min(source.ph, READY.height) - REFERENCE.ankle) / (READY.height - REFERENCE.ankle);
    const height = (length + FLOAT) * share + Math.max(0, source.ph - READY.height) * scale;
    const spin = getSpin(lean);
    const { angle, fold } = hang((height - FLOAT) / length, lean, spin);
    const hem: Foot = {
      x: Math.sin(angle) * length * fold - across,
      lift: (length * (1 - Math.cos(angle) * fold)) / GOWN_TUCK,
      pitch: 0,
    };
    return {
      hip: { x: source.px * scale, y: length - height },
      spin,
      planted: 0,
      frontFoot: hem,
      backFoot: hem,
    };
  };
  return { scale, place };
}
