import { Flames } from "./flames";

const BURN_SECONDS = 1.6;
/** A tab in the background pauses. Without a limit, the fire would jump when the reader comes back. */
const LONGEST_STEP = 0.05;

/** Burns the top bar into the page and away again. */
class BurningBar {
  private readonly flames = new Flames();
  /** How far the fire has come, from 0 on the left to 1 on the right. */
  private way = 0;
  private isWanted = false;
  private isRunning = false;
  private last = 0;

  /**
   * Gets the fire ready.
   *
   * @param bar - The top bar.
   */
  constructor(private readonly bar: HTMLElement) {}

  /**
   * Starts the fire, or turns it around when it is still burning.
   *
   * @param isWanted - Whether the bar should be there afterwards.
   */
  burn(isWanted: boolean): void {
    this.isWanted = isWanted;
    if (this.isRunning) return;
    this.isRunning = true;
    this.way = isWanted ? 0 : 1;
    this.last = performance.now();
    this.bar.after(this.flames.canvas);
    this.step(this.last);
    this.bar.classList.add("is-burning");
  }

  private readonly step = (now: number): void => {
    const passed = Math.min(Math.max(now - this.last, 0) / 1000, LONGEST_STEP) / BURN_SECONDS;
    this.last = now;
    this.way = Math.min(Math.max(this.way + (this.isWanted ? passed : -passed), 0), 1);
    const front = this.flames.draw(this.way, now / 1000);
    this.bar.style.setProperty("--front", `${front}px`);
    if (this.way !== (this.isWanted ? 1 : 0)) {
      requestAnimationFrame(this.step);
      return;
    }
    this.isRunning = false;
    this.bar.classList.remove("is-burning");
    this.flames.canvas.remove();
  };
}

/**
 * Keeps the top bar away while the reader is in the chapter that `data-after` names.
 * It burns in when they leave the chapter. Without the stage it only fades, because
 * those readers asked for less motion or have a device that cannot draw the fire.
 *
 * @param bar - The top bar.
 */
export function watchBar(bar: HTMLElement): void {
  const chapter = document.getElementById(bar.dataset.after ?? "")?.closest(".chapter");
  if (!chapter) {
    bar.classList.add("is-lit");
    return;
  }
  const fire = new BurningBar(bar);
  let isFirst = true;
  // The chapter is over when it no longer covers the middle of the window.
  const observer = new IntersectionObserver(
    (entries) => {
      const isLit = !entries.at(-1)?.isIntersecting;
      // Whoever moves through the bar with the keyboard must not lose their place.
      const isInUse = bar.querySelector(":focus-visible") !== null;
      if (isLit !== bar.classList.contains("is-lit") && (isLit || !isInUse)) {
        bar.classList.toggle("is-lit", isLit);
        // Nothing burns when a link leads straight into the middle of the page.
        if (!isFirst && document.documentElement.classList.contains("cinema")) fire.burn(isLit);
      }
      isFirst = false;
    },
    { rootMargin: "-50% 0px" },
  );
  observer.observe(chapter);
}
