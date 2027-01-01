import { expect, it, vi } from "vitest";

import { usePlayerStore } from "@/stores/player-store";
import { fakeServer, SERVER_PLAYER } from "@/test/fake-server";

import { fetchAvatar, upgradePower } from "./avatar-api";

vi.mock("@The-Last-Worldguard/env/web", () => ({
  env: { VITE_SERVER_URL: "http://server.test" },
}));

it("shows the numbers of the server and lets it take the price", async () => {
  const richer = { ...SERVER_PLAYER, balance: { ...SERVER_PLAYER.balance, money: 2910 } };
  fakeServer({
    "GET /api/player": () => [200, SERVER_PLAYER],
    "POST /api/player/powers/shot/upgrade": () => [200, richer],
  });
  const avatar = await fetchAvatar("timir");
  expect(avatar).toMatchObject({ level: 3, health: 80 });
  expect(avatar.powers[0]).toMatchObject({ input: "D", level: 7, cost: { money: 90 } });
  await upgradePower("shot");
  usePlayerStore.getState().spend({ money: 90 });
  expect(usePlayerStore.getState().balance.money).toBe(2910);
});
