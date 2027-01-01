import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Tests never talk to the server in a developer's .env. There is none until a
// test sets one up with `fakeServer`.
vi.mock("@The-Last-Worldguard/env/web", () => ({ env: { VITE_SERVER_URL: "http://server.test" } }));
vi.stubGlobal("fetch", () => Promise.reject(new TypeError("Failed to fetch")));

// jsdom has no layout, so it does not implement scrolling.
Element.prototype.scrollIntoView = vi.fn();

// jsdom has no media queries either. Tests see pictures that stand still, unless they ask for motion.
window.matchMedia = (query) =>
  Object.assign(new EventTarget(), {
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
  });

afterEach(cleanup);
