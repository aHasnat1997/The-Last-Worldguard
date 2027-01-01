const LONGEST_WAIT = 800;

/**
 * Starts the 3D stage when `boot.js` has found that this device can show it.
 * three.js is loaded after the page can be read, so it never delays the text.
 */
async function start(): Promise<void> {
  const canvas = document.querySelector<HTMLCanvasElement>("#stage");
  if (!canvas || !document.documentElement.classList.contains("cinema")) return;
  // The logo and the first text are painted before the heavy work begins.
  await new Promise((resolve) => "requestIdleCallback" in window ? requestIdleCallback(resolve, { timeout: LONGEST_WAIT }) : setTimeout(resolve, 1));
  try {
    const { Stage } = await import("./stage");
    new Stage(canvas).run();
    canvas.classList.add("is-running");
  } catch (error) {
    // Without the stage, the page shows its pictures in the usual way.
    console.warn("The 3D stage could not start.", error);
    document.documentElement.classList.remove("cinema");
  }
}

void start();
