import { Mesh, MeshBasicMaterial, PlaneGeometry, type PerspectiveCamera, type Texture } from "three";

import { rise } from "../timeline";

const DEGREES = Math.PI / 180;
/** Seconds until the stage has faded in, and until the logo of the page has given way to this one. */
const HANDOVER = { from: 1.4, to: 1.9 };

/**
 * The logo on the stage, exactly where the page shows it. The page itself is in
 * front of the stage, so only with this one planets can pass in front of the logo.
 */
export class Emblem extends Mesh<PlaneGeometry, MeshBasicMaterial> {
  private readonly element = document.querySelector<HTMLElement>("[data-emblem]");
  private readonly cue = this.element?.closest<HTMLElement>("[data-cue]") ?? null;
  private age = 0;

  /** Prepares the logo. It needs its picture before it can be seen. */
  constructor() {
    super(new PlaneGeometry(1, 1), new MeshBasicMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, toneMapped: false }));
  }

  /**
   * Gives it its picture.
   *
   * @param picture - The logo.
   */
  setPicture(picture: Texture): void {
    this.material.map = picture;
    this.material.needsUpdate = true;
  }

  /**
   * Goes to where the logo of the page is, and takes its place there.
   *
   * @param camera - Who looks at it. It must look straight ahead.
   * @param distance - How far away the logo is.
   * @param seconds - The time since the last picture.
   * @returns How clearly it can be seen, from 0 to 1. The page decides this, because its text goes at the same time.
   */
  follow(camera: PerspectiveCamera, distance: number, seconds: number): number {
    if (!this.element) return 0;
    this.age += seconds;
    this.element.style.opacity = String(1 - rise(HANDOVER.from, HANDOVER.to, this.age));
    const box = this.element.getBoundingClientRect();
    const windowHeight = window.innerWidth / camera.aspect;
    const unit = (2 * Math.tan((camera.fov / 2) * DEGREES) * distance) / windowHeight;
    this.scale.set(box.width * unit, box.height * unit, 1);
    this.position.set(
      camera.position.x + (box.left + box.width / 2 - window.innerWidth / 2) * unit,
      camera.position.y - (box.top + box.height / 2 - windowHeight / 2) * unit,
      camera.position.z - distance,
    );
    const share = this.cue?.style.getPropertyValue("--shown") ?? "";
    const shown = share === "" ? 1 : Number(share);
    this.material.opacity = shown;
    this.visible = shown > 0;
    return shown;
  }

  /** Gives the place back to the logo of the page. */
  leave(): void {
    if (this.element) this.element.style.opacity = "";
  }
}
