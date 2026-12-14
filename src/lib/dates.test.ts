import { describe, expect, it } from "vitest";

import { formatIsoDate, todayIsoDate } from "./dates";

describe("todayIsoDate", () => {
  it("completa mês e dia com zero", () => {
    expect(todayIsoDate(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});

describe("formatIsoDate", () => {
  it("mantém o mesmo dia do calendário independente do fuso", () => {
    expect(formatIsoDate("2026-03-01")).toBe("01/03/2026");
  });
});
