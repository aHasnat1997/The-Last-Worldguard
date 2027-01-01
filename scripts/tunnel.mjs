// Puts the game on the internet through a free Cloudflare tunnel, for as long
// as this runs: bun run tunnel
//
// Visitors get the built game, never the source code. The game and the server
// share one address, because browsers block the sign-in cookie between two.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(import.meta.dirname, "..");
const GAME = path.join(ROOT, "apps/game");
const SERVER = path.join(ROOT, "apps/server");
const GAME_PORT = 4173;
/** The server always has this port, so this cannot run next to `bun run dev`. */
const SERVER_PORT = 8080;
/** Seconds that a step may take before something must be wrong. */
const PATIENCE = 40;

const work = mkdtempSync(path.join(tmpdir(), "worldguard-tunnel-"));
const children = new Set();
let isStopping = false;

/** Ends every program that was started here, then this one. */
function stop(code = 0) {
  if (isStopping) return;
  isStopping = true;
  for (const child of children) child.kill();
  rmSync(work, { recursive: true, force: true });
  process.exit(code);
}

/** Starts a program that has to keep running. Without it nothing works, so all stop together. */
function start(name, command, args, options) {
  const child = spawn(command, args, options);
  children.add(child);
  child.on("error", (error) => fail(`${name} could not start: ${error.message}`));
  child.on("exit", (code) => {
    children.delete(child);
    if (!isStopping) fail(`${name} stopped (code ${code}).`);
  });
  return child;
}

function fail(message) {
  if (isStopping) return;
  console.error(`\n✖ ${message}`);
  stop(1);
}

/** Runs a program to its end. */
function run(name, command, args, options) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "inherit"], ...options });
    children.add(child);
    child.on("error", (error) => fail(`${name} failed: ${error.message}`));
    child.on("exit", (code) => {
      children.delete(child);
      if (code === 0) resolve();
      else fail(`${name} failed (code ${code}).`);
    });
  });
}

/** Opens the tunnel and waits for its address, which Cloudflare makes up each time. */
function openTunnel() {
  const args = ["tunnel", "--no-autoupdate", "--url", `http://127.0.0.1:${GAME_PORT}`];
  const child = start("cloudflared", "cloudflared", args, { stdio: ["ignore", "ignore", "pipe"] });
  return new Promise((resolve) => {
    let log = "";
    const timer = setTimeout(() => {
      fail(`Cloudflare gave no address. It said:\n${log}`);
    }, PATIENCE * 1000);
    child.stderr.on("data", (data) => {
      log = (log + data).slice(-4000);
      // "api" is Cloudflare's own address, which shows up in errors.
      const address = /https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com/.exec(log)?.[0];
      if (!address) return;
      clearTimeout(timer);
      resolve(address);
    });
    child.on("exit", () => {
      if (log) console.error(log);
    });
  });
}

/** Whether no other program uses a port. */
function isFree(port) {
  return new Promise((resolve) => {
    const probe = createServer();
    probe.once("error", () => resolve(false));
    // On all addresses, like the server of `bun run dev`.
    probe.listen(port, () => probe.close(() => resolve(true)));
  });
}

async function waitForServer() {
  for (let tries = 0; tries < PATIENCE * 4; tries += 1) {
    const isUp = await fetch(`http://127.0.0.1:${SERVER_PORT}/health`).then(
      ({ ok }) => ok,
      () => false,
    );
    if (isUp) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  fail("The server did not start.");
}

/** Whether a request is for the dashboard, also when its address is written in a tricky way. */
function isForAdmins(url) {
  try {
    return decodeURIComponent(url).startsWith("/api/admin");
  } catch {
    return true;
  }
}

/** Shows the built game, and passes everything for the server on to it. */
async function serveGame(address, outDir) {
  const { resolve } = createRequire(path.join(GAME, "package.json"));
  const vite = path.join(path.dirname(resolve("vite/package.json")), "dist/node/index.js");
  const { preview } = await import(pathToFileURL(vite).href);
  const target = `http://127.0.0.1:${SERVER_PORT}`;
  await preview({
    root: GAME,
    configFile: false,
    logLevel: "warn",
    build: { outDir },
    preview: {
      host: "127.0.0.1",
      port: GAME_PORT,
      strictPort: true,
      allowedHosts: [new URL(address).hostname],
      proxy: {
        // The dashboard stays on this computer. False means "not found".
        "/api/": { target, bypass: ({ url }) => (isForAdmins(url) ? false : undefined) },
        "/health": target,
        "/ws": { target, ws: true },
      },
    },
  });
}

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => stop());
process.on("uncaughtException", (error) => fail(error.message));

if (spawnSync("cloudflared", ["--version"]).error) {
  fail(
    "cloudflared is not installed. On Arch and CachyOS: sudo pacman -S cloudflared\n" +
      "  Other systems: https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/",
  );
}

// Before the tunnel opens, or visitors would reach the other program.
if (!(await isFree(SERVER_PORT))) {
  fail(`Port ${SERVER_PORT} is in use. Stop "bun run dev" first, then try again.`);
}

console.log("1/3 Opening the tunnel...");
const address = await openTunnel();

console.log("2/3 Building the game and the server...");
const outDir = path.join(work, "game");
const binary = path.join(work, "server");
await Promise.all([
  run("Building the game", "bun", ["run", "build", "--outDir", outDir, "--logLevel", "error"], {
    cwd: GAME,
    env: { ...process.env, VITE_SERVER_URL: address },
  }),
  run("Building the server", "go", ["build", "-o", binary, "./cmd/server"], { cwd: SERVER }),
]);

console.log("3/3 Starting...");
start("The server", binary, [], {
  // It reads the rest, such as JWT_SECRET, from the .env file there.
  cwd: SERVER,
  stdio: ["ignore", "ignore", "inherit"],
  env: {
    ...process.env,
    HOST: "127.0.0.1",
    PORT: String(SERVER_PORT),
    CORS_ORIGIN: address,
    COOKIE_SECURE: "true",
    COOKIE_CROSS_SITE: "false",
    // Everybody arrives through the tunnel, so their real address is in a header.
    TRUSTED_PROXIES: "127.0.0.1,::1",
    LOG_LEVEL: "production",
  },
});
await waitForServer();
await serveGame(address, outDir);

console.log(`
✔ The game is online:

    ${address}

  Send this address to your friends, and open it yourself too.
  Anybody who has it can play. Press Ctrl + C to take the game offline.
`);
