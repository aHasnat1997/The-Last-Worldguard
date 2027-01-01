import { expect, it, vi } from "vitest";

import { fakeServer, SERVER_PLAYER } from "@/test/fake-server";

import { acceptBattle, fetchBattle } from "./battle-api";

vi.mock("@The-Last-Worldguard/env/web", () => ({
  env: { VITE_SERVER_URL: "http://server.test" },
}));

it("fights with the levels and stakes of the server", async () => {
  const server = fakeServer({
    "GET /api/opponents": () => [
      200,
      {
        level: 3,
        stake: { food: 10 },
        opponentStake: { food: 120 },
        opponents: [{ heroId: "himani", level: 4 }],
      },
    ],
    "POST /api/battles": () => [
      201,
      {
        battle: { id: 9, playerLevel: 3, opponentLevel: 5, stake: { food: 8 }, opponentStake: { food: 120 } },
        player: SERVER_PLAYER,
      },
    ],
  });
  const battle = await fetchBattle({ heroId: "orun", planet: "Home", ground: "Umbra" }, "himani");
  expect(battle.player).toMatchObject({ level: 3, stake: { food: 10 } });
  expect(battle.opponent).toMatchObject({ level: 4, stake: { food: 120 } });

  const accepted = await acceptBattle(battle);
  expect(accepted).toMatchObject({ id: 9, player: { stake: { food: 8 } }, opponent: { level: 5 } });
  expect(server.received.at(-1)?.body).toEqual({ opponentId: "himani" });
});
