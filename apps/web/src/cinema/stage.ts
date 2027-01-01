import { ColorManagement, LinearSRGBColorSpace, WebGLRenderer } from "three";

import type { SceneData } from "@/lib/scene-data";

import type { Act, View } from "./act";
import { createAct } from "./acts";
import { findChapters, findFocusedCue, getProgress, measureChapters, showCues, type Chapter } from "./chapters";
import { Compositor } from "./compositor";
import { TextureShelf } from "./textures";
import { clamp01, follow } from "./timeline";

/** A scene and how far its pictures have arrived. */
interface Running {
  /** The scene. */
  act: Act;
  /** Whether its pictures are there. */
  isReady: boolean;
  /** Whether nothing more is loading, also when something went wrong. */
  isSettled: boolean;
  /** From 0, dark, to 1. */
  light: number;
}

/** Lenis already makes the wheel soft. This only evens out touch screens and the keyboard, so it is quick. */
const SCROLL_SPEED = 18;
/** Jumps of more windows than this are not shown as a flight. */
const JUMP = 2.5;
/** Scenes are built this many windows before they are seen, and removed this many after. */
const AHEAD = { build: 1.6, drop: 3 };
const LIGHT_SPEED = 3;
const SMALL_SCREEN = 820;
/** The most points the stage may have. More is not sharper, because the paintings are not larger. */
const MOST_PIXELS = 3_400_000;
const SHARPEST = { small: 2, large: 2 };
const LONGEST_STEP = 0.1;
/** When pictures take longer than this on average, several times in a row, the stage gets coarser. */
const SLOW = { seconds: 1 / 38, pictures: 40, times: 3, factor: 0.8, least: 0.5 };
const RUSH_SPEED = 3.2;

/** Draws the scenes of a page on one canvas behind it, and follows the scrolling. */
export class Stage {
  private readonly renderer: WebGLRenderer;
  private readonly compositor: Compositor;
  private readonly shelf: TextureShelf;
  private readonly chapters = findChapters();
  private readonly running = new Map<Chapter, Running>();
  private readonly isSmall = Math.min(window.innerWidth, window.innerHeight) < SMALL_SCREEN / 2 || window.innerWidth < SMALL_SCREEN;
  private readonly view: View = { aspect: 1, isTall: false, pointer: { x: 0, y: 0 } };
  private readonly goal = { x: 0, y: 0 };
  private scroll = window.scrollY;
  private windowHeight = window.innerHeight;
  /** Whether something changed its size. A new size clears the canvas, so it has to wait for the next picture. */
  private isOutdated = false;
  private sharpness = 1;
  private slowness = { seconds: 0, pictures: 0, times: 0 };
  private rush = 0;
  private last = 0;
  private start = 0;

  /**
   * Prepares the canvas. Nothing is drawn before {@link Stage.run}.
   *
   * @param canvas - The canvas behind the page.
   */
  constructor(private readonly canvas: HTMLCanvasElement) {
    // The paintings are shown exactly as they are, so no color is converted.
    ColorManagement.enabled = false;
    this.renderer = new WebGLRenderer({ canvas, powerPreference: "high-performance", antialias: false });
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.compositor = new Compositor(this.renderer);
    this.shelf = new TextureShelf(this.renderer);
  }

  /** Starts to draw, until the page is left. */
  run(): void {
    this.resize();
    // Also fires when a picture or a font moves the chapters.
    new ResizeObserver(() => (this.isOutdated = true)).observe(document.body);
    window.addEventListener("resize", () => (this.isOutdated = true));
    document.addEventListener("focusin", ({ target }) => {
      const place = target instanceof Element ? findFocusedCue(this.chapters, target, this.windowHeight) : null;
      if (place !== null) window.scrollTo(0, place);
    });
    if (window.matchMedia("(hover: hover)").matches) {
      window.addEventListener("pointermove", ({ clientX, clientY }) => {
        this.goal.x = (clientX / window.innerWidth) * 2 - 1;
        this.goal.y = (clientY / window.innerHeight) * 2 - 1;
      });
    }
    this.renderer.setAnimationLoop((now) => this.draw(now / 1000));
  }

  private resize(): void {
    this.isOutdated = false;
    // The canvas is as high as the window without the bars of a phone's browser, so it never jumps.
    const { clientWidth: width, clientHeight: height } = this.canvas;
    this.windowHeight = window.innerHeight;
    this.view.aspect = width / Math.max(height, 1);
    this.view.isTall = this.view.aspect < 0.95;
    const wanted = Math.min(window.devicePixelRatio, this.isSmall ? SHARPEST.small : SHARPEST.large);
    const allowed = Math.sqrt(MOST_PIXELS / Math.max(width * height, 1));
    this.renderer.setPixelRatio(Math.min(wanted, allowed) * this.sharpness);
    this.renderer.setSize(width, height, false);
    this.compositor.resize(this.canvas.width, this.canvas.height);
    measureChapters(this.chapters);
  }

  private draw(now: number): void {
    if (this.start === 0) this.start = now;
    if (this.isOutdated) this.resize();
    const passed = now - this.last;
    const seconds = Math.min(passed, LONGEST_STEP);
    this.last = now;
    this.followReader(seconds);
    this.castActs();
    for (const chapter of this.chapters) {
      if (this.getDistance(chapter) < 1) showCues(chapter, getProgress(chapter, this.scroll, this.windowHeight));
    }

    const visible = this.chapters.filter((chapter) => this.isOnScreen(chapter));
    const [first, second] = visible.map((chapter) => ({ chapter, running: this.running.get(chapter) }));
    if (!first) return;
    const time = now - this.start;
    for (const { chapter, running } of [first, second].filter((entry) => entry !== undefined)) {
      // Drawing a scene before it is ready would make the page wait for the graphics card.
      if (!running?.isReady) continue;
      running.light = follow(running.light, 1, LIGHT_SPEED, seconds);
      const progress = getProgress(chapter, this.scroll, this.windowHeight);
      running.act.update({ progress, time, seconds, view: this.view });
    }
    const next = second?.running;
    this.compositor.draw({
      first: first.running?.isReady ? first.running.act : null,
      firstLight: first.running?.light ?? 0,
      second: next?.isReady ? next.act : null,
      secondLight: next?.light ?? 0,
      blend: second ? clamp01((this.scroll + this.windowHeight - second.chapter.top) / this.windowHeight) : 0,
      time,
      rush: this.rush,
    });
    this.watchSpeed(passed);
  }

  private followReader(seconds: number): void {
    const goal = window.scrollY;
    const before = this.scroll;
    const isJump = Math.abs(goal - before) > this.windowHeight * JUMP;
    this.scroll = isJump ? goal : follow(before, goal, SCROLL_SPEED, seconds);
    const speed = isJump ? 0 : Math.abs(this.scroll - before) / this.windowHeight / Math.max(seconds, 0.001);
    this.rush = follow(this.rush, clamp01(speed / RUSH_SPEED), 6, seconds);
    this.view.pointer.x = follow(this.view.pointer.x, this.goal.x, 3, seconds);
    this.view.pointer.y = follow(this.view.pointer.y, this.goal.y, 3, seconds);
  }

  // Removes the scenes that are far away and builds the ones that are near: one
  // after another, the nearest first, so that slow phones can still scroll.
  private castActs(): void {
    let nearest: Chapter | null = null;
    for (const chapter of this.chapters) {
      const distance = this.getDistance(chapter);
      const running = this.running.get(chapter);
      if (running && distance > AHEAD.drop) {
        running.act.dispose();
        this.running.delete(chapter);
      }
      if (!running && distance < (nearest ? this.getDistance(nearest) : AHEAD.build)) nearest = chapter;
    }
    const isBusy = [...this.running.values()].some(({ isSettled }) => !isSettled);
    if (nearest && (!isBusy || this.getDistance(nearest) === 0)) this.build(nearest);
  }

  private build(chapter: Chapter): void {
    // Written by our own pages, see `SceneData`.
    const data = JSON.parse(chapter.element.dataset.scene ?? "{}") as SceneData;
    const act = createAct(data, { textures: this.shelf.open(), isSmall: this.isSmall });
    const added: Running = { act, isReady: false, isSettled: false, light: 0 };
    this.running.set(chapter, added);
    act.ready
      .then(() => this.renderer.compileAsync(act.scene, act.camera))
      .then(() => (added.isReady = true))
      // Without its pictures the scene stays dark, and the text can still be read.
      .catch((error: unknown) => console.warn("A scene could not be loaded.", error))
      .finally(() => (added.isSettled = true));
  }

  // How many windows a chapter is away. 0 when it can be seen.
  private getDistance({ top, height }: Chapter): number {
    const below = top - (this.scroll + this.windowHeight);
    const above = this.scroll - (top + height);
    return Math.max(below, above, 0) / this.windowHeight;
  }

  private isOnScreen({ top, height }: Chapter): boolean {
    return top < this.scroll + this.windowHeight - 1 && top + height > this.scroll + 1;
  }

  private watchSpeed(passed: number): void {
    // A page in the background, or a scene that is being built, says nothing about the graphics card.
    const isBuilding = [...this.running.values()].some(({ isSettled, light }) => !isSettled || light === 0);
    if (isBuilding || passed > LONGEST_STEP || this.sharpness <= SLOW.least) return;
    this.slowness.seconds += passed;
    this.slowness.pictures += 1;
    if (this.slowness.pictures < SLOW.pictures) return;
    const isSlow = this.slowness.seconds / this.slowness.pictures > SLOW.seconds;
    // One slow moment can have many reasons, such as a picture on its way to the graphics card.
    this.slowness = { seconds: 0, pictures: 0, times: isSlow ? this.slowness.times + 1 : 0 };
    if (this.slowness.times < SLOW.times) return;
    this.slowness.times = 0;
    this.sharpness *= SLOW.factor;
    this.isOutdated = true;
  }
}
