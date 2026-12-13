import { describe, expect, it } from "vitest";

import { createExpenseSchema, MAX_EXPENSE_AMOUNT_CENTS } from "./schema";

const validInput = {
  description: "Taxi to the airport",
  amountCents: 4590,
  category: "TRANSPORT",
  incurredOn: "2026-01-15",
};

function errorFieldsFor(input: unknown) {
  const result = createExpenseSchema.safeParse(input);
  return result.success
    ? []
    : result.error.issues.map((issue) => issue.path[0]);
}

describe("createExpenseSchema", () => {
  it("accepts a valid expense", () => {
    expect(createExpenseSchema.safeParse(validInput).success).toBe(true);
  });

  it("trims the description", () => {
    const result = createExpenseSchema.parse({
      ...validInput,
      description: "  Lunch  ",
    });
    expect(result.description).toBe("Lunch");
  });

  it.each([
    ["a too short description", { description: "ab" }, "description"],
    ["a zero amount", { amountCents: 0 }, "amountCents"],
    ["a fractional amount", { amountCents: 10.5 }, "amountCents"],
    [
      "an amount above the limit",
      { amountCents: MAX_EXPENSE_AMOUNT_CENTS + 1 },
      "amountCents",
    ],
    ["an unknown category", { category: "PARTY" }, "category"],
    ["a malformed date", { incurredOn: "15/01/2026" }, "incurredOn"],
    ["a future date", { incurredOn: "2999-01-01" }, "incurredOn"],
  ])("rejects %s", (_, override, field) => {
    expect(errorFieldsFor({ ...validInput, ...override })).toContain(field);
  });
});
