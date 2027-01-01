import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StatBar } from "./stat-bar";

const widths = () =>
  Array.from(screen.getByRole("meter").children, (fill) => (fill as HTMLElement).style.width);

describe("StatBar", () => {
  it("fills in proportion and describes its value", () => {
    render(<StatBar label="Level" value={850} max={1000} />);
    const meter = screen.getByRole("meter", { name: "Level" });
    expect(meter).toHaveAttribute("aria-valuenow", "850");
    expect(meter).toHaveAttribute("aria-valuetext", "850 of 1,000");
    expect(widths()).toEqual(["85%"]);
  });

  it.each([
    [-10, 100, "0%"],
    [140, 100, "100%"],
    [5, 0, "0%"],
  ])("keeps %d of %d inside the bar", (value, max, width) => {
    render(<StatBar label="Health" value={value} max={max} />);
    expect(widths()).toEqual([width]);
  });

  it("shows recent damage behind the fill, but not healing", () => {
    const { rerender } = render(<StatBar label="Health" value={38} previousValue={54} />);
    expect(widths()).toEqual(["54%", "38%"]);
    rerender(<StatBar label="Health" value={60} previousValue={54} />);
    expect(widths()).toEqual(["60%"]);
  });
});
