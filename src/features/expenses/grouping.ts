// Funções puras, sem acesso ao banco, para poderem ser testadas isoladamente.
import type { ExpenseDto } from "./service";

export type EmployeeRef = {
  id: string;
  name: string;
};

/** Uma despesa junto com o colaborador que a registrou. */
export type ExpenseWithEmployeeDto = ExpenseDto & {
  employee: EmployeeRef;
};

/** Tudo o que o financeiro precisa para fazer uma transferência a um colaborador. */
export type EmployeeReimbursementGroup = {
  employee: EmployeeRef;
  expenses: ExpenseDto[];
  totalCents: number;
};

/**
 * Agrupa despesas por colaborador e soma o total de cada grupo em centavos.
 * Os grupos saem ordenados pelo nome do colaborador; dentro de cada grupo,
 * as despesas mantêm a ordem em que chegaram.
 */
export function groupExpensesByEmployee(
  expenses: ExpenseWithEmployeeDto[],
): EmployeeReimbursementGroup[] {
  // Agrupa pelo id, não pelo nome: dois colaboradores podem ter o mesmo nome.
  const groups = new Map<string, EmployeeReimbursementGroup>();

  for (const { employee, ...expense } of expenses) {
    let group = groups.get(employee.id);
    if (!group) {
      group = {
        employee: { id: employee.id, name: employee.name },
        expenses: [],
        totalCents: 0,
      };
      groups.set(employee.id, group);
    }
    group.expenses.push(expense);
    // Soma inteiros em centavos; a formatação fica para a tela, com formatCents.
    group.totalCents += expense.amountCents;
  }

  return [...groups.values()].sort(
    (a, b) =>
      a.employee.name.localeCompare(b.employee.name, "pt-BR") ||
      a.employee.id.localeCompare(b.employee.id),
  );
}
