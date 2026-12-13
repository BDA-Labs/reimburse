import { describe, expect, it } from "vitest";

import { formatCents, parseAmountToCents } from "./money";

describe("parseAmountToCents", () => {
  it.each([
    ["12", 1200],
    ["12.5", 1250],
    ["12.50", 1250],
    ["12,50", 1250],
    [" 0.01 ", 1],
    ["1999.99", 199999],
  ])("parses %j as %i cents", (input, expected) => {
    expect(parseAmountToCents(input)).toBe(expected);
  });

  it.each(["", "abc", "0", "0.00", "-5", "12.345", "1,234.56", "12."])(
    "rejects %j",
    (input) => {
      expect(parseAmountToCents(input)).toBeNull();
    },
  );
});

describe("formatCents", () => {
  it("formats cents as Brazilian reais", () => {
    expect(formatCents(123456)).toBe("R$1,234.56");
  });
});
