import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";

import { send } from "@/lib/api/client";
import { useSessionStore } from "@/stores/session-store";
import { fakeServer, refuse, welcome } from "@/test/fake-server";

import { BlockedDialog } from "./blocked-dialog";

const REASON = "This account has been blocked. Reason: Cheating";
const blocked = () => refuse(403, "blocked", REASON);

it("signs a blocked player out and tells them why", async () => {
  fakeServer({
    "POST /api/auth/login": () => [200, welcome()],
    "GET /api/player": blocked,
  });
  await useSessionStore.getState().signIn({ email: "nadia@example.com", password: "correct horse" });
  render(<BlockedDialog />);
  expect(screen.queryByRole("dialog")).toBeNull();

  await expect(send("GET", "/api/player")).rejects.toThrow(REASON);
  expect(await screen.findByRole("dialog", { name: "Account blocked" })).toHaveTextContent(REASON);
  expect(useSessionStore.getState().account).toBeNull();

  await userEvent.click(screen.getByRole("button", { name: "OK" }));
  expect(useSessionStore.getState().blockMessage).toBeNull();
});

it("starts on the sign-in screen with the message when the account was blocked meanwhile", async () => {
  fakeServer({ "POST /api/auth/refresh": blocked });
  await expect(useSessionStore.getState().resume()).resolves.toBeUndefined();
  expect(useSessionStore.getState().blockMessage).toBe(REASON);
});
