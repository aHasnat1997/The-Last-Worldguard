import { beforeEach, describe, expect, it, vi } from "vitest";

import { send } from "@/lib/api/client";
import { fakeServer, refuse, SERVER_PLAYER, welcome } from "@/test/fake-server";

import { saveChoices } from "./choices-sync";
import { usePlayerStore } from "./player-store";
import { useSessionStore } from "./session-store";

vi.mock("@The-Last-Worldguard/env/web", () => ({
  env: { VITE_SERVER_URL: "http://server.test/" },
}));

const session = () => useSessionStore.getState();
const player = () => usePlayerStore.getState();
const credentials = { email: "nadia@example.com", password: "correct horse" };
const LOGIN = "POST /api/auth/login";
const REFRESH = "POST /api/auth/refresh";
const PLAYER = "GET /api/player";
const CHOOSE = "PATCH /api/player";

describe("session", () => {
  beforeEach(async () => {
    fakeServer({ "POST /api/auth/logout": () => [204] });
    await session().signOut();
  });

  it("takes over the player of the account when signing in", async () => {
    const server = fakeServer({ [LOGIN]: () => [200, welcome()] });
    await session().signIn(credentials);
    expect(session().account?.name).toBe("Nadia");
    expect(player()).toMatchObject({ heroId: "timir", planetName: "New Dhaka" });
    expect(player().balance).toEqual(SERVER_PLAYER.balance);
    // Nothing the server already knows is sent back.
    expect(server.routes()).toEqual([LOGIN]);
  });

  it("gives a new account the choices on this device", async () => {
    player().chooseHero("himani");
    const server = fakeServer({
      "POST /api/auth/register": () => [201, welcome()],
      [CHOOSE]: () => [200, SERVER_PLAYER],
    });
    await session().register({ ...credentials, name: "Nadia" });
    await saveChoices();
    expect(player().heroId).toBe("himani");
    expect(server.received.at(-1)).toMatchObject({
      route: CHOOSE,
      body: { heroId: "himani", planetName: null },
      token: "Bearer first",
    });
  });

  it("starts signed out without a session, but not when the server is down", async () => {
    fakeServer({ [REFRESH]: () => refuse(401, "no_session") });
    await expect(session().resume()).resolves.toBeUndefined();
    expect(session().account).toBeNull();
    fakeServer({});
    await expect(session().resume()).rejects.toThrow("Failed to fetch");
  });

  it("gets one new token for several requests at once", async () => {
    let hasExpired = true;
    const server = fakeServer({
      [LOGIN]: () => [200, welcome()],
      [REFRESH]: () => {
        hasExpired = false;
        return [200, welcome(undefined, "second")];
      },
      [PLAYER]: () => (hasExpired ? refuse(401, "unauthorized") : [200, SERVER_PLAYER]),
    });
    await session().signIn(credentials);
    await Promise.all([send("GET", "/api/player"), send("GET", "/api/player")]);
    expect(server.routes().filter((route) => route === REFRESH)).toHaveLength(1);
    expect(server.received.at(-1)?.token).toBe("Bearer second");
  });

  it.each([
    ["the session has ended", () => refuse(401, "no_session")],
    ["somebody else signed in", () => [200, welcome("other@example.com")] as const],
  ])("signs out when %s", async (_, refresh) => {
    fakeServer({
      [LOGIN]: () => [200, welcome()],
      [REFRESH]: refresh,
      [PLAYER]: () => refuse(401, "unauthorized"),
    });
    await session().signIn(credentials);
    await expect(send("GET", "/api/player")).rejects.toThrow();
    expect(session().account).toBeNull();
    expect(player()).toMatchObject({ heroId: "orun", planetName: null });
  });

  it("saves a choice later when the server was down", async () => {
    fakeServer({ [LOGIN]: () => [200, welcome()] });
    await session().signIn(credentials);
    player().chooseHero("kankal");
    await expect(saveChoices()).rejects.toThrow();
    expect(player().heroId).toBe("kankal");

    const server = fakeServer({ [CHOOSE]: () => [200, SERVER_PLAYER] });
    window.dispatchEvent(new Event("online"));
    await saveChoices();
    expect(server.received).toMatchObject([{ route: CHOOSE, body: { heroId: "kankal" } }]);
  });
});
