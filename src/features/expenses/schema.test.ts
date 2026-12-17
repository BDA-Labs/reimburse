import { describe, expect, it } from "vitest";

import {
  createExpenseSchema,
  expenseListQuerySchema,
  MAX_EXPENSE_AMOUNT_CENTS,
  statusFilterFromSearchParams,
} from "./schema";

const validInput = {
  description: "Táxi até o aeroporto",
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
  it("aceita uma despesa válida", () => {
    expect(createExpenseSchema.safeParse(validInput).success).toBe(true);
  });

  it("remove espaços da descrição", () => {
    const result = createExpenseSchema.parse({
      ...validInput,
      description: "  Almoço  ",
    });
    expect(result.description).toBe("Almoço");
  });

  it.each([
    ["descrição curta demais", { description: "ab" }, "description"],
    ["valor zero", { amountCents: 0 }, "amountCents"],
    ["valor com fração de centavo", { amountCents: 10.5 }, "amountCents"],
    [
      "valor acima do limite",
      { amountCents: MAX_EXPENSE_AMOUNT_CENTS + 1 },
      "amountCents",
    ],
    ["categoria desconhecida", { category: "PARTY" }, "category"],
    ["data mal formatada", { incurredOn: "15/01/2026" }, "incurredOn"],
    ["data no futuro", { incurredOn: "2999-01-01" }, "incurredOn"],
  ])("rejeita %s", (_, override, field) => {
    expect(errorFieldsFor({ ...validInput, ...override })).toContain(field);
  });
});

describe("expenseListQuerySchema", () => {
  it.each(["DRAFT", "SUBMITTED", "APPROVED", "REJECTED", "PAID"])(
    "aceita o status %s",
    (status) => {
      expect(expenseListQuerySchema.parse({ status })).toEqual({ status });
    },
  );

  it("aceita a ausência do status, que significa todas", () => {
    expect(expenseListQuerySchema.parse({})).toEqual({});
  });

  it.each([
    ["um valor desconhecido", "FOO"],
    ["um status em minúsculas", "submitted"],
    ["um valor vazio", ""],
  ])("rejeita %s", (_, status) => {
    const result = expenseListQuerySchema.safeParse({ status });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Escolha um status válido.");
  });

  it("rejeita o status repetido", () => {
    const result = expenseListQuerySchema.safeParse({
      status: ["DRAFT", "PAID"],
    });

    expect(result.success).toBe(false);
  });
});

describe("statusFilterFromSearchParams", () => {
  it("devolve o status da URL quando ele é válido", () => {
    expect(statusFilterFromSearchParams({ status: "SUBMITTED" })).toBe(
      "SUBMITTED",
    );
  });

  it("devolve undefined sem o parâmetro", () => {
    expect(statusFilterFromSearchParams({})).toBeUndefined();
  });

  it("ignora um status desconhecido e mostra todas", () => {
    expect(statusFilterFromSearchParams({ status: "FOO" })).toBeUndefined();
  });

  it("ignora o status repetido na URL", () => {
    expect(
      statusFilterFromSearchParams({ status: ["DRAFT", "PAID"] }),
    ).toBeUndefined();
  });
});
