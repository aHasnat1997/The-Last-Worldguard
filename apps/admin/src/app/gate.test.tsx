import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeEach, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import { queryClient } from "@/lib/query-client";
import type { PlayerRow } from "@/lib/types";

import { router } from "./router";

type Answer = readonly [status: number, body?: unknown];

// Answers requests. Routes without an answer fail like a server that is down.
function fakeServer(answers: Record<string, () => Answer>) {
  const received: { route: string; body: unknown }[] = [];
  vi.stubGlobal("fetch", (url: string, { method, body }: RequestInit) => {
    const route = `${method ?? "GET"} ${url.replace("http://server.test/api/admin", "")}`;
    received.push({ route, body: typeof body === "string" ? JSON.parse(body) : undefined });
    const answer = answers[route]?.();
    if (!answer) return Promise.reject(new TypeError("Failed to fetch"));
    const [status, content] = answer;
    return Promise.resolve(new Response(content === undefined ? null : JSON.stringify(content), { status }));
  });
  return received;
}

const refuse = (status: number, code: string): Answer => [status, { error: { code, message: code } }];
const signedIn = (mustChangePassword = false): Answer => [
  200,
  { token: "secret", admin: { email: "admin@example.com", mustChangePassword } },
];
const REFRESH = "POST /auth/refresh";

const PLAYER: PlayerRow = {
  id: 5,
  name: "Nadia",
  email: "nadia@example.com",
  createdAt: "2026-12-31T00:00:00Z",
  lastSeenAt: null,
  blockedAt: null,
  blockReason: "",
  heroId: "timir",
  level: 3,
  wins: 4,
  losses: 2,
  food: 10,
  medicine: 20,
  money: 3000,
  coins: 40,
  isOnline: true,
};
const DETAIL = {
  account: PLAYER,
  player: {
    choices: { planetName: null, ground: null },
    progress: { experience: 50, goal: 600 },
    avatar: { powers: [{ id: "shot", level: 7 }] },
    planet: { needs: [{ id: "food", value: 20, isLow: true }], buildings: [{ id: "farm", level: 5 }] },
  },
  canFight: false,
  battles: [],
  audit: [],
  devices: 1,
  activeDays: 2,
};

function open(path: string) {
  render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RouterProvider router={createMemoryRouter(router.routes, { initialEntries: [path] })} />
      </TooltipProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => queryClient.clear());

it("asks the first admin for a password of their own before anything else", async () => {
  const user = userEvent.setup();
  const received = fakeServer({
    [REFRESH]: () => refuse(401, "no_session"),
    "POST /auth/login": () => signedIn(true),
  });
  open("/players");
  await user.type(await screen.findByLabelText("Email"), "admin@example.com");
  await user.type(screen.getByLabelText("Password"), "first password");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  expect(await screen.findByRole("heading", { name: "Choose your own password" })).toBeVisible();
  expect(received.map(({ route }) => route)).toEqual([REFRESH, "POST /auth/login"]);

  await user.type(screen.getByLabelText("Current password"), "first password");
  await user.type(screen.getByLabelText("New password"), "second password");
  await user.type(screen.getByLabelText("New password again"), "something else");
  await user.click(screen.getByRole("button", { name: "Change password" }));
  expect(screen.getByText("The new passwords are not the same.")).toBeVisible();
  expect(received).toHaveLength(2);
});

it("gives a player resources", async () => {
  const user = userEvent.setup();
  const received = fakeServer({
    [REFRESH]: () => signedIn(),
    "GET /players/5": () => [200, DETAIL],
    "POST /players/5/resources": () => [204],
  });
  open("/players/5");
  await user.click(await screen.findByRole("button", { name: "Give resources" }));
  const dialog = within(await screen.findByRole("dialog"));
  await user.type(dialog.getByLabelText("Money"), "5000");
  await user.type(dialog.getByLabelText("Reason"), "Winner of May");
  await user.click(dialog.getByRole("button", { name: "Give" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(received.find(({ route }) => route.startsWith("POST /players"))?.body).toEqual({
    food: 0,
    medicine: 0,
    money: 5000,
    coins: 0,
    reason: "Winner of May",
  });
});

it("asks before it blocks a player, and sends the reason", async () => {
  const user = userEvent.setup();
  const received = fakeServer({
    [REFRESH]: () => signedIn(),
    "GET /players/5": () => [200, DETAIL],
    "POST /players/5/block": () => [204],
  });
  open("/players/5");
  await user.click(await screen.findByRole("button", { name: "Block" }));
  const dialog = within(await screen.findByRole("alertdialog", { name: "Block Nadia?" }));
  expect(received.some(({ route }) => route.startsWith("POST /players"))).toBe(false);
  await user.type(dialog.getByLabelText("Reason"), "Cheating");
  await user.click(dialog.getByRole("button", { name: "Block" }));
  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  expect(received).toContainEqual({ route: "POST /players/5/block", body: { reason: "Cheating" } });
});

it("leads back to signing in when the session has ended", async () => {
  let refreshes = 0;
  fakeServer({
    [REFRESH]: () => (refreshes++ === 0 ? signedIn() : refuse(401, "no_session")),
    "GET /players/5": () => refuse(401, "unauthorized"),
  });
  open("/players/5");
  expect(await screen.findByRole("heading", { name: "Sign in" })).toBeVisible();
});

it("leads to the settings while PostHog is not connected", async () => {
  fakeServer({
    [REFRESH]: () => signedIn(),
    "GET /analytics?days=30": () => refuse(409, "not_connected"),
    "GET /analytics/live": () => refuse(409, "not_connected"),
  });
  open("/analytics");
  expect(await screen.findByRole("button", { name: "Connect PostHog" })).toHaveAttribute("href", "/settings");
});
