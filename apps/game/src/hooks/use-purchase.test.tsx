import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { usePlayerStore } from "@/stores/player-store";

import { usePurchase } from "./use-purchase";

const balance = { food: 0, medicine: 0, money: 500, coins: 0 };
const offer = { title: "Upgrade?", confirmLabel: "Upgrade", cost: { money: 350 } };
const money = () => usePlayerStore.getState().balance.money;

describe("usePurchase", () => {
  beforeEach(() => usePlayerStore.setState({ balance }));

  it("pays only after confirming, and only once", async () => {
    const deliver = vi.fn(() => Promise.resolve());
    const { result } = renderHook(() => usePurchase());
    act(() => result.current.request({ ...offer, deliver }));
    expect(result.current.isOpen).toBe(true);
    expect(money()).toBe(500);
    await act(() => result.current.confirm());
    expect(money()).toBe(150);
    expect(result.current.isOpen).toBe(false);
    expect(deliver).toHaveBeenCalledOnce();
  });

  it("pays nothing when cancelled", () => {
    const { result } = renderHook(() => usePurchase());
    act(() => result.current.request({ ...offer, deliver: () => Promise.resolve() }));
    act(() => result.current.cancel());
    expect(result.current.isOpen).toBe(false);
    expect(money()).toBe(500);
  });

  it("stays open and pays nothing when delivery fails", async () => {
    const { result } = renderHook(() => usePurchase());
    act(() => result.current.request({ ...offer, deliver: () => Promise.reject(new Error("offline")) }));
    await act(() => result.current.confirm());
    expect(result.current).toMatchObject({ isOpen: true, hasFailed: true });
    expect(money()).toBe(500);
  });
});
