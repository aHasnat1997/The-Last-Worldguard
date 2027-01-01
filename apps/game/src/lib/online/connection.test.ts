import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { setAccess } from "@/lib/api/client";

import { connect } from "./connection";

vi.mock("@The-Last-Worldguard/env/web", () => ({
  env: { VITE_SERVER_URL: "http://server.test" },
}));

/** A connection whose other end is the test. */
class FakeSocket extends EventTarget {
  static readonly OPEN = 1;
  static all: FakeSocket[] = [];
  readyState = FakeSocket.OPEN;
  sent: unknown[] = [];
  constructor() {
    super();
    FakeSocket.all.push(this);
  }
  send(text: string) {
    this.sent.push(JSON.parse(text));
  }
  receive(message: object) {
    this.dispatchEvent(new MessageEvent("message", { data: JSON.stringify(message) }));
  }
  close() {
    if (this.readyState !== FakeSocket.OPEN) return;
    this.readyState = 3;
    this.dispatchEvent(new Event("close"));
  }
}

const onChange = vi.fn();
let stop: () => void;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("WebSocket", FakeSocket);
  FakeSocket.all = [];
  onChange.mockClear();
  setAccess({ token: "secret", account: { email: "nadia@example.com" } });
  stop = connect({ onMessage: vi.fn(), onChange });
});
afterEach(() => {
  stop();
  vi.useRealTimers();
});

it("signs in, and comes back after the connection is lost", async () => {
  const [first] = FakeSocket.all;
  first?.dispatchEvent(new Event("open"));
  expect(first?.sent).toEqual([{ type: "hello", token: "secret" }]);
  first?.receive({ type: "welcome" });
  expect(onChange).toHaveBeenLastCalledWith(true);
  first?.close();
  expect(onChange).toHaveBeenLastCalledWith(false);
  await vi.advanceTimersByTimeAsync(1000);
  expect(FakeSocket.all).toHaveLength(2);
});

it("tries again when a server never greets, such as one of an older version", async () => {
  await vi.advanceTimersByTimeAsync(6000);
  expect(FakeSocket.all).toHaveLength(2);
  FakeSocket.all[1]?.receive({ type: "welcome" });
  await vi.advanceTimersByTimeAsync(20_000);
  expect(FakeSocket.all).toHaveLength(2);
  expect(onChange).toHaveBeenLastCalledWith(true);
});
