import { render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as motion from "@/lib/motion";
import type { HeroId } from "@/types/hero";

import { animateFigure, type FigureOptions } from "../living/animate-figure";
import { PosterHero } from "./poster-hero";

// jsdom has no graphics card.
vi.mock("@/lib/motion", { spy: true });
vi.mock("../living/animate-figure", () => ({ animateFigure: vi.fn() }));

const start = vi.mocked(animateFigure);

const show = (heroId: HeroId) =>
  render(
    <StrictMode>
      <PosterHero heroId={heroId} />
    </StrictMode>,
  );

const lastOptions = (): FigureOptions | undefined => start.mock.lastCall?.[2];

describe("PosterHero", () => {
  beforeEach(() => {
    start.mockReset();
    start.mockImplementation((_canvas, _hero, { onChange }) => {
      onChange(true);
      return vi.fn();
    });
    vi.spyOn(motion, "wantsLessMotion").mockReturnValue(false);
  });

  afterEach(() => vi.restoreAllMocks());

  it("lets each hero act once, and then only breathe", () => {
    show("orun").unmount();
    expect(lastOptions()?.hasAction).toBe(true);
    show("orun").unmount();
    expect(lastOptions()?.hasAction).toBe(false);
    show("himani");
    expect(lastOptions()?.hasAction).toBe(true);
  });

  it("shows the still figure when the browser cannot move it", () => {
    start.mockImplementation((_canvas, _hero, { onChange }) => {
      onChange(false);
      return vi.fn();
    });
    show("timir");
    expect(screen.getByRole("img", { name: "Timir" }).closest(".opacity-0")).toBeNull();
  });

  it("stands still for players who want less motion", () => {
    vi.spyOn(motion, "wantsLessMotion").mockReturnValue(true);
    show("vesper");
    expect(start).not.toHaveBeenCalled();
    expect(screen.getByRole("img", { name: "Sister Vesper" }).closest(".opacity-0")).toBeNull();
  });
});
