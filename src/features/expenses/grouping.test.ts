import { describe, expect, it } from "vitest";

import {
  type EmployeeRef,
  type ExpenseWithEmployeeDto,
  groupExpensesByEmployee,
} from "./grouping";

const ana: EmployeeRef = { id: "user-ana", name: "Ana Souza" };
const eduardo: EmployeeRef = { id: "user-eduardo", name: "Eduardo Rocha" };
const bruna: EmployeeRef = { id: "user-bruna", name: "Bruna Alves" };

let nextId = 1;

function approvedExpense(
  employee: EmployeeRef,
  amountCents: number,
): ExpenseWithEmployeeDto {
  const id = `expense-${nextId++}`;
  return {
    id,
    description: `Despesa ${id}`,
    amountCents,
    category: "MEALS",
    incurredOn: "2026-11-10",
    status: "APPROVED",
    createdAt: "2026-11-10T12:00:00.000Z",
    employee,
  };
}

describe("groupExpensesByEmployee", () => {
  it("retorna uma lista vazia quando não há despesas", () => {
    expect(groupExpensesByEmployee([])).toEqual([]);
  });

  it("cria um grupo para um colaborador com uma despesa só", () => {
    const expense = approvedExpense(ana, 4_590);

    const groups = groupExpensesByEmployee([expense]);

    expect(groups).toHaveLength(1);
    expect(groups[0].employee).toEqual(ana);
    expect(groups[0].totalCents).toBe(4_590);
    expect(groups[0].expenses.map((e) => e.id)).toEqual([expense.id]);
  });

  it("soma os centavos de cada colaborador separadamente", () => {
    const groups = groupExpensesByEmployee([
      approvedExpense(ana, 8_750),
      approvedExpense(eduardo, 15_000),
      approvedExpense(ana, 21_400),
      approvedExpense(eduardo, 1),
    ]);

    expect(groups.map((g) => [g.employee.name, g.totalCents])).toEqual([
      ["Ana Souza", 30_150],
      ["Eduardo Rocha", 15_001],
    ]);
  });

  it("ordena os grupos pelo nome do colaborador", () => {
    const groups = groupExpensesByEmployee([
      approvedExpense(eduardo, 100),
      approvedExpense(ana, 100),
      approvedExpense(bruna, 100),
    ]);

    expect(groups.map((g) => g.employee.name)).toEqual([
      "Ana Souza",
      "Bruna Alves",
      "Eduardo Rocha",
    ]);
  });

  it("mantém a ordem das despesas dentro de cada grupo", () => {
    const first = approvedExpense(ana, 100);
    const second = approvedExpense(eduardo, 200);
    const third = approvedExpense(ana, 300);

    const [anaGroup] = groupExpensesByEmployee([first, second, third]);

    expect(anaGroup.expenses.map((e) => e.id)).toEqual([first.id, third.id]);
  });

  it("não mistura colaboradores diferentes com o mesmo nome", () => {
    const otherAna: EmployeeRef = { id: "user-ana-2", name: "Ana Souza" };

    const groups = groupExpensesByEmployee([
      approvedExpense(ana, 100),
      approvedExpense(otherAna, 200),
    ]);

    expect(groups).toHaveLength(2);
    expect(groups.map((g) => g.totalCents).sort((a, b) => a - b)).toEqual([
      100, 200,
    ]);
  });

  it("não inclui o colaborador dentro de cada despesa do grupo", () => {
    const [group] = groupExpensesByEmployee([approvedExpense(ana, 100)]);

    expect(group.expenses[0]).not.toHaveProperty("employee");
  });
});
