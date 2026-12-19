import type { ExpenseDto } from "../service";
import { canDelete, canTransition } from "../status-transitions";
import { DeleteExpenseButton } from "./delete-expense-button";
import { SubmitExpenseButton } from "./submit-expense-button";

/**
 * Ações de uma linha de "Minhas despesas". Cada ação consulta a mesma regra que a
 * API usa, então botão e API nunca discordam. Novas ações (como Editar) entram aqui.
 */
export function ExpenseRowActions({ expense }: { expense: ExpenseDto }) {
  const canSubmit = canTransition(expense.status, "SUBMITTED");
  const deletable = canDelete(expense.status);

  if (!canSubmit && !deletable) {
    return null;
  }

  return (
    <div className="flex items-start justify-end gap-1">
      {canSubmit && <SubmitExpenseButton expenseId={expense.id} />}
      {deletable && (
        <DeleteExpenseButton
          expenseId={expense.id}
          description={expense.description}
        />
      )}
    </div>
  );
}
