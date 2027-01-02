import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createProgress, download } from "./download";

describe("download", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("tries again by itself after a lost connection and a broken answer", async () => {
    const answer = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new TypeError("offline"))
      .mockResolvedValueOnce(new Response("", { status: 502 }))
      .mockResolvedValueOnce(new Response("hero"));
    vi.stubGlobal("fetch", answer);
    const file = download("/hero.webp");
    await vi.runAllTimersAsync();
    expect((await file).size).toBe(4);
    expect(answer).toHaveBeenCalledTimes(3);
  });

  it("gives up in the end", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockRejectedValue(new TypeError("offline")));
    const failure = expect(download("/hero.webp")).rejects.toThrow("offline");
    await vi.runAllTimersAsync();
    await failure;
  });

  it("does not wait forever for a file that stands still", async () => {
    const answer = vi.fn<typeof fetch>((_, options) => {
      if (answer.mock.calls.length > 1) return Promise.resolve(new Response("hero"));
      return new Promise((_resolve, reject) => {
        options?.signal?.addEventListener("abort", () => reject(new Error("stuck")));
      });
    });
    vi.stubGlobal("fetch", answer);
    const file = download("/hero.webp");
    await vi.runAllTimersAsync();
    expect((await file).size).toBe(4);
  });
});

describe("createProgress", () => {
  it("counts all files and never goes back", () => {
    const shares: number[] = [];
    const progress = createProgress((share) => shares.push(share));
    const [first, second] = [progress.add(), progress.add()];
    first(100, 100);
    second(1, 4_000_000);
    second(4_000_000, 4_000_000);
    first(100, 100);
    expect(shares).toEqual(shares.toSorted((a, b) => a - b));
    expect(shares[0]).toBeLessThan(0.1);
    expect(shares.at(-1)).toBe(1);
  });
});
