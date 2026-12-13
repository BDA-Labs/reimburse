import { describe, expect, it } from "vitest";

import { formatIsoDate, todayIsoDate } from "./dates";

describe("todayIsoDate", () => {
  it("pads month and day", () => {
    expect(todayIsoDate(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});

describe("formatIsoDate", () => {
  it("keeps the same calendar day regardless of time zone", () => {
    expect(formatIsoDate("2026-03-01")).toBe("Mar 1, 2026");
  });
});
