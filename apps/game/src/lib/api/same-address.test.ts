import { expect, it, vi } from "vitest";

import { hasServer, send, SOCKET_URL } from "./client";

vi.mock("@The-Last-Worldguard/env/web", () => ({ env: { VITE_SERVER_URL: "/" } }));

it("finds a server that has the address of the page", async () => {
  const fetched = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));

  await send("GET", "/api/player");

  const { host, origin } = window.location;
  expect(hasServer).toBe(true);
  expect(SOCKET_URL).toBe(`ws://${host}/ws`);
  expect(fetched).toHaveBeenCalledWith(`${origin}/api/player`, expect.anything());
});
