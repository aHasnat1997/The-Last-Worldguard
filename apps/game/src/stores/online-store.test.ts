import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ConnectionListener } from "@/lib/online/connection";
import { getFightLink } from "@/lib/online/fight-link";
import type { RemotePlayer } from "@/lib/online/messages";

import { useMatchStore } from "./match-store";
import { useOnlineStore } from "./online-store";

const { sendOnline, connect } = vi.hoisted(() => ({
  sendOnline: vi.fn(),
  connect: vi.fn<(listener: ConnectionListener) => () => void>(() => () => undefined),
}));
vi.mock("@/lib/online/connection", () => ({ sendOnline, connect }));

const online = () => useOnlineStore.getState();
const match = () => useMatchStore.getState();
const nadia: RemotePlayer = { name: "Nadia", heroId: "timir", planetName: "", ground: "Agnis", level: 3 };
const rafi: RemotePlayer = { name: "Rafi", heroId: "orun", planetName: "Home", ground: "", level: 1 };

let server: ConnectionListener;

describe("online", () => {
  beforeEach(() => {
    sendOnline.mockClear();
    useOnlineStore.setState(useOnlineStore.getInitialState());
    useMatchStore.setState(useMatchStore.getInitialState());
    online().connect();
    const listener = connect.mock.lastCall?.[0];
    if (!listener) throw new Error("Nobody listens.");
    server = listener;
    server.onChange(true);
  });
  const startFight = () =>
    server.onMessage({ type: "fight", id: 5, side: "right", left: nadia, right: rafi });

  it("shows a challenge and answers it", async () => {
    server.onMessage({ type: "invitation", id: 1, from: nadia });
    expect(online().invitations[0]?.from).toMatchObject({ name: "Nadia", planet: "Umbra" });
    await online().answer(1, true);
    expect(online().invitations).toEqual([]);
    expect(sendOnline).toHaveBeenLastCalledWith({ type: "accept", id: 1 });
  });

  it("tells the challenger what came of it", async () => {
    await online().invite("rafi@example.com");
    expect(online().invitedEmail).toBe("rafi@example.com");
    server.onMessage({ type: "invited", id: 2 });
    server.onMessage({ type: "invitationEnded", id: 2, reason: "declined" });
    expect(online()).toMatchObject({
      invitedEmail: null,
      notice: "rafi@example.com does not want to fight now.",
    });
  });

  it("starts the same fight on both sides, first on the ground of the challenged", () => {
    startFight();
    expect(match().challenge).toMatchObject({
      online: { id: 5, side: "right" },
      player: { name: "Rafi", planet: "Home", stake: {} },
      opponent: { name: "Nadia", planet: "Umbra" },
      grounds: [
        { planet: "Home", scenery: "Verdara" },
        { planet: "Umbra", scenery: "Agnis" },
      ],
    });
    server.onMessage({ type: "steps", steps: [1, 2], ahead: 0 });
    expect(getFightLink().steps).toEqual([1, 2]);
    startFight();
    expect(getFightLink().steps).toEqual([]);
  });

  it("wins when the opponent leaves, but not after the end", () => {
    startFight();
    server.onMessage({ type: "ended", reason: "left", winner: "right" });
    expect(match().outcome).toBe("won");
    expect(online().notice).toBe("Nadia has left the fight.");

    startFight();
    match().finish("lost");
    server.onMessage({ type: "ended", reason: "left", winner: "right" });
    expect(match().outcome).toBe("lost");
  });

  it("cancels a fight that nobody can win", () => {
    startFight();
    server.onMessage({ type: "ended", reason: "notReady", winner: "" });
    expect(match().challenge).toBeNull();
    expect(online().notice).toMatch(/could not be loaded/);
  });

  it("loses the fight with the connection", () => {
    startFight();
    server.onChange(false);
    expect(match().outcome).toBe("lost");
    expect(online()).toMatchObject({ isAlone: true, notice: "Your connection was lost." });
  });
});
