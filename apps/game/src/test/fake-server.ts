import { vi } from "vitest";

import type { ServerPlayer } from "@/lib/api/player";

/** The address that tests of the server must use in their mock of the environment. */
export const FAKE_URL = "http://server.test";

/** One request that arrived. */
interface Received {
  route: string;
  body: unknown;
  token: string | null;
}

/** Answers a request: a status and a body. */
type Answer = readonly [status: number, body?: unknown];

/**
 * Replaces `fetch`. Routes without an answer fail like a server that is down.
 *
 * @param answers - What to answer on each route, such as "GET /api/player".
 * @returns What arrived.
 */
export function fakeServer(answers: Record<string, () => Answer>) {
  const received: Received[] = [];
  vi.stubGlobal("fetch", (url: string, { method, headers, body }: RequestInit) => {
    const route = `${method ?? "GET"} ${url.replace(FAKE_URL, "")}`;
    received.push({
      route,
      body: typeof body === "string" ? JSON.parse(body) : undefined,
      token: new Headers(headers).get("Authorization"),
    });
    const answer = answers[route]?.();
    if (!answer) return Promise.reject(new TypeError("Failed to fetch"));
    const [status, content] = answer;
    return Promise.resolve(
      new Response(content === undefined ? null : JSON.stringify(content), { status }),
    );
  });
  return { received, routes: () => received.map(({ route }) => route) };
}

export const refuse = (status: number, code: string, message = code): Answer => [
  status,
  { error: { code, message } },
];

export const SERVER_PLAYER: ServerPlayer = {
  choices: { heroId: "timir", planetName: "New Dhaka", ground: null, planetLook: null },
  balance: { food: 10, medicine: 20, money: 3000, coins: 40 },
  progress: { level: 3, experience: 50, goal: 600 },
  record: { wins: 4, losses: 2 },
  avatar: {
    health: 80,
    maxHealth: 100,
    healCost: { medicine: 20 },
    powers: [{ id: "shot", level: 7, cost: { money: 90 } }],
  },
  planet: {
    needs: [{ id: "food", value: 60, cost: { food: 50 } }],
    buildings: [{ id: "farm", level: 5, cost: { money: 230 } }],
  },
};

export const welcome = (email = "nadia@example.com", token = "first") => ({
  token,
  account: { email, name: "Nadia", createdAt: "2026-12-31T00:00:00Z" },
  player: SERVER_PLAYER,
});
