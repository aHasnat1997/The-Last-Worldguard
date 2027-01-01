import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

vi.mock("@The-Last-Worldguard/env/web", () => ({ env: { VITE_SERVER_URL: "http://server.test" } }));
vi.stubGlobal("fetch", () => Promise.reject(new TypeError("Failed to fetch")));

// jsdom has neither a layout nor media queries.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  },
);
window.matchMedia = (query) =>
  Object.assign(new EventTarget(), {
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
  });

afterEach(cleanup);
