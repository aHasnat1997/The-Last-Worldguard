import { expect, it } from "vitest";

import { formatAgo, formatCountry, formatDay, formatDuration, formatShort } from "./format";

it("writes numbers, times and countries", () => {
  expect(formatShort(9870)).toBe("9,870");
  expect(formatShort(12_450)).toBe("12.5K");
  expect(formatDuration(0)).toBe("0s");
  expect(formatDuration(7500)).toBe("2h 5m");
  expect(formatDay("2027-01-31")).toBe("Jan 31");
  expect(formatCountry("BD")).toBe("Bangladesh");
  expect(formatCountry("")).toBe("Unknown");
  const now = Date.parse("2027-01-01T12:00:00Z");
  expect(formatAgo("2027-01-01T11:55:00Z", now)).toBe("5 minutes ago");
  expect(formatAgo("2027-01-01T11:59:50Z", now)).toBe("just now");
});
