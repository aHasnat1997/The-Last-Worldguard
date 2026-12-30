import {
  CHARACTERS,
  findCharacter,
  type AnimationDefinition,
  type AnimationName,
  type ArtSpec,
  type JointSpec,
  type RigSpec,
  type SoftSpec,
} from "@The-Last-Worldguard/characters";

import chhayaSheet from "@/assets/rigs/chhaya.webp";
import kankalSheet from "@/assets/rigs/kankal.webp";
import raktimaSheet from "@/assets/rigs/raktima.webp";
import timirSheet from "@/assets/rigs/timir.webp";
import type { HeroId } from "@/types/hero";

import { loadImage } from "./load-image";
import { chhaya } from "./rigs/chhaya";
import { kankal } from "./rigs/kankal";
import { raktima } from "./rigs/raktima";
import { timir } from "./rigs/timir";

const RIGS: Readonly<Record<HeroId, { sheet: string; spec: RigSpec }>> = {
  ronjoy: CHARACTERS.ronjoy.rig,
  himani: CHARACTERS.himani.rig,
  bijoya: CHARACTERS.bijoya.rig,
  kankal: { sheet: kankalSheet, spec: kankal },
  surjo: CHARACTERS.surjo.rig,
  dipti: CHARACTERS.dipti.rig,
  raktima: { sheet: raktimaSheet, spec: raktima },
  timir: { sheet: timirSheet, spec: timir },
  chhaya: { sheet: chhayaSheet, spec: chhaya },
  jyoti: CHARACTERS.jyoti.rig,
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
  /** Whether it keeps its shape at the elbow. */
  isRigid?: true;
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
  /** The hero's animations, or null while the hero still moves with springs only. */
  animations: Readonly<Record<AnimationName, AnimationDefinition>> | null;
}

/**
 * Cuts one piece out of a sheet.
 *
 * @param sheet - The hero's sheet.
 * @param art - Which piece.
 * @returns The piece.
 */
function cutOut(sheet: HTMLImageElement, art: ArtSpec): Art {
  const { x, y, width, height, left, top, soft, isRigid } = art;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")?.drawImage(sheet, x, y, width, height, 0, 0, width, height);
  return { canvas, left, top, ...(soft && { soft }), ...(isRigid && { isRigid }) };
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
  return {
    spec,
    joints: spec.joints.map((joint) => cutOutJoint(image, joint)),
    animations: findCharacter(heroId)?.animations ?? null,
  };
}
