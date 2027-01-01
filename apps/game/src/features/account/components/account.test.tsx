import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useSessionStore } from "@/stores/session-store";
import { fakeServer, refuse, SERVER_PLAYER, welcome } from "@/test/fake-server";

import { AccountScreen } from "./account-screen";
import { LoginScreen } from "./login-screen";

vi.mock("@The-Last-Worldguard/env/web", () => ({
  env: { VITE_SERVER_URL: "http://server.test" },
}));

const account = () => useSessionStore.getState().account;
const LOGIN = "POST /api/auth/login";

describe("LoginScreen", () => {
  beforeEach(() => useSessionStore.setState({ account: null }));

  it("signs in with Enter, and keeps the text after a mistake", async () => {
    const user = userEvent.setup();
    render(<LoginScreen />, { wrapper: MemoryRouter });
    fakeServer({ [LOGIN]: () => refuse(401, "wrong_login", "The email or the password is wrong.") });
    await user.type(screen.getByLabelText("Email"), "nadia@example.com");
    await user.type(screen.getByLabelText("Password"), "correct horse{Enter}");
    expect(await screen.findByText("The email or the password is wrong.")).toBeVisible();
    expect(screen.getByLabelText("Password")).toHaveValue("correct horse");

    const server = fakeServer({ [LOGIN]: () => [200, welcome()] });
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    await vi.waitFor(() => expect(account()?.name).toBe("Nadia"));
    expect(server.received[0]?.body).toEqual({
      email: "nadia@example.com",
      password: "correct horse",
    });
  });
});

describe("AccountScreen", () => {
  beforeEach(() => {
    useSessionStore.setState({ account: welcome().account });
  });

  it("shows the progress and the decided battles", async () => {
    const battle = { heroId: "orun", opponentId: "timir", opponentLevel: 5, startedAt: "2026-12-31T00:00:00Z" };
    fakeServer({
      "GET /api/player": () => [200, SERVER_PLAYER],
      "GET /api/battles": () => [
        200,
        [
          { ...battle, id: 2, status: "open" },
          { ...battle, id: 1, status: "won" },
        ],
      ],
    });
    render(<AccountScreen />, { wrapper: MemoryRouter });
    expect(await screen.findByText("Avatar level 3")).toBeVisible();
    expect(screen.getAllByText(/Orun against Timir, level 5/)).toHaveLength(1);
  });

  it("deletes the account only after the password and a question", async () => {
    const user = userEvent.setup();
    const server = fakeServer({ "POST /api/me/delete": () => [204] });
    render(<AccountScreen />, { wrapper: MemoryRouter });
    await user.click(screen.getByRole("tab", { name: "Sign out" }));
    await user.type(screen.getByLabelText("Password"), "correct horse{Enter}");
    await user.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(server.routes()).not.toContain("POST /api/me/delete");
    await vi.waitFor(() =>
      expect(screen.getByRole("button", { name: "Delete account" })).toBeVisible(),
    );
    await user.click(screen.getByRole("button", { name: "Delete account" }));
    await user.click(await screen.findByRole("button", { name: "Delete for good" }));
    await vi.waitFor(() => expect(account()).toBeNull());
  });
});
