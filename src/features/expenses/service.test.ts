import { beforeEach, describe, expect, it, vi } from "vitest";

// O service é marcado como `server-only`, que lança erro fora do servidor do Next.
vi.mock("server-only", () => ({}));

// Substitui o banco por funções falsas: cada teste define o que elas devolvem.
vi.mock("@/lib/db", () => ({
  db: {
    expense: {
      deleteMany: vi.fn(),
      findFirst: vi.fn(),
    },
  },
}));

import { db } from "@/lib/db";

import { deleteDraftExpense } from "./service";

const deleteMany = vi.mocked(db.expense.deleteMany);
const findFirst = vi.mocked(db.expense.findFirst);

const EMPLOYEE_ID = "user_1";
const EXPENSE_ID = "exp_1";

describe("deleteDraftExpense", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("exclui o rascunho do dono", async () => {
    deleteMany.mockResolvedValue({ count: 1 });

    const result = await deleteDraftExpense(EMPLOYEE_ID, EXPENSE_ID);

    expect(result).toEqual({ ok: true });
    expect(findFirst).not.toHaveBeenCalled();
  });

  it("filtra por id, dono e status na mesma query", async () => {
    deleteMany.mockResolvedValue({ count: 1 });

    await deleteDraftExpense(EMPLOYEE_ID, EXPENSE_ID);

    expect(deleteMany).toHaveBeenCalledWith({
      where: {
        id: EXPENSE_ID,
        employeeId: EMPLOYEE_ID,
        status: { in: ["DRAFT"] },
      },
    });
  });

  it("responde NOT_FOUND quando a despesa não existe ou é de outra pessoa", async () => {
    deleteMany.mockResolvedValue({ count: 0 });
    findFirst.mockResolvedValue(null);

    const result = await deleteDraftExpense(EMPLOYEE_ID, EXPENSE_ID);

    expect(result).toEqual({ ok: false, reason: "NOT_FOUND" });
    expect(findFirst).toHaveBeenCalledWith({
      where: { id: EXPENSE_ID, employeeId: EMPLOYEE_ID },
      select: { id: true },
    });
  });

  it("responde INVALID_STATUS quando a despesa do dono não é mais rascunho", async () => {
    deleteMany.mockResolvedValue({ count: 0 });
    findFirst.mockResolvedValue({ id: EXPENSE_ID } as never);

    const result = await deleteDraftExpense(EMPLOYEE_ID, EXPENSE_ID);

    expect(result).toEqual({ ok: false, reason: "INVALID_STATUS" });
  });
});
