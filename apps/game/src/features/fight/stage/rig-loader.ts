import bijoyaSheet from "@/assets/rigs/bijoya.webp";
import chhayaSheet from "@/assets/rigs/chhaya.webp";
import diptiSheet from "@/assets/rigs/dipti.webp";
import himaniSheet from "@/assets/rigs/himani.webp";
import jyotiSheet from "@/assets/rigs/jyoti.webp";
import kankalSheet from "@/assets/rigs/kankal.webp";
import raktimaSheet from "@/assets/rigs/raktima.webp";
import ronjoySheet from "@/assets/rigs/ronjoy.webp";
import surjoSheet from "@/assets/rigs/surjo.webp";
import timirSheet from "@/assets/rigs/timir.webp";
import type { HeroId } from "@/types/hero";

import { loadImage } from "./load-image";
import type { ArtSpec, JointSpec, RigSpec, SoftSpec } from "./rig-spec";
import { bijoya } from "./rigs/bijoya";
import { chhaya } from "./rigs/chhaya";
import { dipti } from "./rigs/dipti";
import { himani } from "./rigs/himani";
import { jyoti } from "./rigs/jyoti";
import { kankal } from "./rigs/kankal";
import { raktima } from "./rigs/raktima";
import { ronjoy } from "./rigs/ronjoy";
import { surjo } from "./rigs/surjo";
import { timir } from "./rigs/timir";

/** Pixels on a sheet per unit of the hero. Sharp on large screens too. */
export const TEXTURE_SCALE = 0.62;

const RIGS: Readonly<Record<HeroId, { sheet: string; spec: RigSpec }>> = {
  ronjoy: { sheet: ronjoySheet, spec: ronjoy },
  himani: { sheet: himaniSheet, spec: himani },
  bijoya: { sheet: bijoyaSheet, spec: bijoya },
  kankal: { sheet: kankalSheet, spec: kankal },
  surjo: { sheet: surjoSheet, spec: surjo },
  dipti: { sheet: diptiSheet, spec: dipti },
  raktima: { sheet: raktimaSheet, spec: raktima },
  timir: { sheet: timirSheet, spec: timir },
  chhaya: { sheet: chhayaSheet, spec: chhaya },
  jyoti: { sheet: jyotiSheet, spec: jyoti },
};

/** One picture of a hero. */
export interface Art {
  /** The finished picture. */
  canvas: HTMLCanvasElement;
  /** Where its left edge sits in its joint. */
  left: number;
  /** Where its top edge sits in its joint. */
  top: number;
  /** Its loose part, if it has one. */
  soft?: SoftSpec;
}

/** A joint whose pieces are ready to be drawn. */
export interface Joint extends Omit<JointSpec, "children"> {
  /** Pictures and joints, from back to front. */
  children: (Art | Joint)[];
}

/** A hero taken apart into moving pieces. */
export interface RigArt {
  /** The hero's measurements. */
  spec: RigSpec;
  /** The outermost groups, from back to front. */
  joints: Joint[];
}

/**
 * Cuts one piece out of a sheet.
 *
 * @param sheet - The hero's sheet.
 * @param art - Which piece.
 * @returns The piece.
 */
function cutOut(sheet: HTMLImageElement, art: ArtSpec): Art {
  const { x, y, width, height, left, top, soft } = art;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")?.drawImage(sheet, x, y, width, height, 0, 0, width, height);
  return { canvas, left, top, ...(soft && { soft }) };
}

/**
 * Cuts out every piece of a joint and of the joints that hang from it.
 *
 * @param sheet - The hero's sheet.
 * @param joint - The joint.
 * @returns The joint with its pictures.
 */
function cutOutJoint(sheet: HTMLImageElement, joint: JointSpec): Joint {
  const children = joint.children.map((child) =>
    "children" in child ? cutOutJoint(sheet, child) : cutOut(sheet, child),
  );
  return { ...joint, children };
}

/**
 * Loads a hero's sheet and cuts it into moving pieces.
 *
 * @param heroId - The hero.
 * @returns The pieces.
 */
export async function loadRig(heroId: HeroId): Promise<RigArt> {
  const { sheet, spec } = RIGS[heroId];
  const image = await loadImage(sheet);
  return { spec, joints: spec.joints.map((joint) => cutOutJoint(image, joint)) };
}
