import { expect, it } from "vitest";

import { usePlayerStore } from "@/stores/player-store";
import { fakeServer, SERVER_PLAYER } from "@/test/fake-server";

import { fetchAvatar, upgradePower } from "./avatar-api";

it("shows the numbers of the server and lets it take the price", async () => {
  fakeServer({
    "GET /api/player": () => [200, SERVER_PLAYER],
    "POST /api/player/powers/shot/upgrade": () => [
      200,
      {
        ...SERVER_PLAYER,
        balance: { ...SERVER_PLAYER.balance, money: 2910 },
        avatar: { powers: [{ id: "shot", level: 8, cost: { money: 135 } }] },
      },
    ],
  });
  const avatar = await fetchAvatar("timir");
  expect(avatar.level).toBe(3);
  expect(avatar.powers[0]).toMatchObject({ input: "D", level: 7, cost: { money: 90 } });
  expect((await upgradePower("timir", "shot")).powers[0]?.level).toBe(8);
  expect(usePlayerStore.getState().balance.money).toBe(2910);
});
