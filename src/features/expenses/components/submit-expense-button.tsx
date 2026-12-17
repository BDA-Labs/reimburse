"use client";

import { SendIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

export function SubmitExpenseButton({ expenseId }: { expenseId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const response = await fetch(`/api/expenses/${expenseId}/submit`, {
        method: "POST",
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setError(body?.error?.message ?? "Não foi possível enviar a despesa.");
      }

      // Busca a lista de novo no servidor e atualiza só o que mudou, sem recarregar
      // a página. Também roda no erro: se a despesa já tinha sido enviada em outra
      // aba (409), a linha passa a mostrar o status certo.
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        size="sm"
        variant="outline"
        onClick={handleClick}
        disabled={isPending}
      >
        <SendIcon />
        {isPending ? "Enviando…" : "Enviar"}
      </Button>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
