import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { usePurchase } from "./use-purchase";

const offer = { title: "Upgrade?", confirmLabel: "Upgrade", cost: { money: 350 } };

describe("usePurchase", () => {
  it("delivers only after confirming, and only once", async () => {
    const deliver = vi.fn(() => Promise.resolve());
    const { result } = renderHook(() => usePurchase());
    act(() => result.current.request({ ...offer, deliver }));
    expect(result.current.isOpen).toBe(true);
    expect(deliver).not.toHaveBeenCalled();
    await act(() => result.current.confirm());
    expect(result.current.isOpen).toBe(false);
    expect(deliver).toHaveBeenCalledOnce();
  });

  it("delivers nothing when cancelled", () => {
    const deliver = vi.fn(() => Promise.resolve());
    const { result } = renderHook(() => usePurchase());
    act(() => result.current.request({ ...offer, deliver }));
    act(() => result.current.cancel());
    expect(result.current.isOpen).toBe(false);
    expect(deliver).not.toHaveBeenCalled();
  });

  it("stays open when delivery fails", async () => {
    const { result } = renderHook(() => usePurchase());
    act(() => result.current.request({ ...offer, deliver: () => Promise.reject(new Error("offline")) }));
    await act(() => result.current.confirm());
    expect(result.current).toMatchObject({ isOpen: true, hasFailed: true });
  });
});
