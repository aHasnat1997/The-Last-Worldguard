import type { HeroId } from "@/types/hero";

import { rasterize, SVG_NAMESPACE } from "./rasterize";
import { RIG_SPECS, type RigSpec, type Role } from "./rig-specs";

/** Pixels in the texture per unit of the drawing. Sharp on large screens too. */
export const TEXTURE_SCALE = 0.62;
/** Room around each shape for its outline. */
const MARGIN = 12;

/** A piece of a drawing that never changes shape. */
export interface Art {
  /** The finished picture. */
  canvas: HTMLCanvasElement;
  /** Where its left edge sits in its group. */
  left: number;
  /** Where its top edge sits in its group. */
  top: number;
}

/** A group of a drawing that turns around its own origin. */
export interface Joint {
  /** The body part, or null when it only follows its parent. */
  role: Role | null;
  /** Shift from the parent. */
  x: number;
  /** Shift from the parent. */
  y: number;
  /** Turn in the original drawing, in degrees. */
  angle: number;
  /** -1 when the drawing mirrors this group. */
  flip: 1 | -1;
  /** Pictures and joints, from back to front. */
  children: (Art | Joint)[];
}

/** A drawing taken apart into moving pieces. */
export interface RigArt {
  /** Which part is which. */
  spec: RigSpec;
  /** The outermost groups, from back to front. */
  joints: (Art | Joint)[];
}

/**
 * Reads the numbers of one step of a transform attribute.
 *
 * @param text - The attribute, such as "translate(0 248) rotate(8) scale(1 1)".
 * @param step - The name of the step.
 * @returns Its numbers.
 */
function readNumbers(text: string, step: string): number[] {
  const match = new RegExp(`${step}\\(([^)]*)\\)`).exec(text);
  return match?.[1]?.split(/[\s,]+/).map(Number) ?? [];
}

/**
 * Turns shapes that belong together into one picture.
 *
 * @param shapes - Neighboring shapes of one group.
 * @param workspace - An SVG in the page, needed to measure shapes.
 * @returns The picture, or null when the shapes are empty.
 */
async function drawShapes(shapes: Element[], workspace: SVGSVGElement): Promise<Art | null> {
  const group = document.createElementNS(SVG_NAMESPACE, "g");
  group.append(...shapes.map((shape) => shape.cloneNode(true)));
  workspace.append(group);
  const { x, y, width, height } = group.getBBox();
  const markup = group.innerHTML;
  group.remove();
  if (width === 0 || height === 0) return null;
  const left = x - MARGIN;
  const top = y - MARGIN;
  const size = { width: width + MARGIN * 2, height: height + MARGIN * 2 };
  const canvas = await rasterize(markup, { left, top, ...size }, TEXTURE_SCALE);
  return { canvas, left, top };
}

/**
 * Takes a group apart into pictures and joints, keeping their order.
 *
 * @param group - The group.
 * @param path - Its position in the drawing.
 * @param spec - Which part is which.
 * @param workspace - An SVG in the page.
 * @returns The pieces, from back to front.
 */
async function takeApart(
  group: Element,
  path: string,
  spec: RigSpec,
  workspace: SVGSVGElement,
): Promise<(Art | Joint)[]> {
  const pieces: Promise<Art | Joint | null>[] = [];
  let shapes: Element[] = [];
  const finishShapes = () => {
    if (shapes.length > 0) pieces.push(drawShapes(shapes, workspace));
    shapes = [];
  };

  for (const [index, child] of [...group.children].entries()) {
    const childPath = path ? `${path}.${String(index)}` : String(index);
    if (spec.hidden.includes(childPath)) continue;
    const text = child.getAttribute("transform");
    if (child.tagName !== "g" || !text) {
      shapes.push(child);
      continue;
    }
    finishShapes();
    const [x = 0, y = 0] = readNumbers(text, "translate");
    const [angle = 0] = readNumbers(text, "rotate");
    const [scaleX = 1] = readNumbers(text, "scale");
    const role = spec.roles[childPath] ?? null;
    // Both feet point at the opponent, although the drawing turns one away.
    const flip = scaleX < 0 && role !== "backThigh" ? -1 : 1;
    pieces.push(
      takeApart(child, childPath, spec, workspace).then((children) => ({
        role,
        x,
        y,
        angle,
        flip,
        children,
      })),
    );
  }
  finishShapes();
  return (await Promise.all(pieces)).filter((piece) => piece !== null);
}

/**
 * Loads a hero's drawing and takes it apart into moving pieces.
 *
 * @param heroId - The hero.
 * @returns The pieces.
 */
export async function loadRig(heroId: HeroId): Promise<RigArt> {
  const spec = RIG_SPECS[heroId];
  const response = await fetch(spec.source);
  if (!response.ok) throw new Error(`Could not load the drawing of ${heroId}`);
  const drawing = new DOMParser().parseFromString(await response.text(), "image/svg+xml");

  const workspace = document.createElementNS(SVG_NAMESPACE, "svg");
  workspace.setAttribute("aria-hidden", "true");
  workspace.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  document.body.append(workspace);
  try {
    return { spec, joints: await takeApart(drawing.documentElement, "", spec, workspace) };
  } finally {
    workspace.remove();
  }
}
