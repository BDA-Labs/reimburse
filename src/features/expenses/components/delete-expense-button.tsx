"use client";

import { Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type Props = { expenseId: string; description: string };

export function DeleteExpenseButton({ expenseId, description }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleOpenChange(next: boolean) {
    // Não deixa fechar o diálogo no meio da exclusão.
    if (isPending) return;
    setOpen(next);
    if (!next && error) {
      // Depois de um erro, a lista pode estar desatualizada (por exemplo, o rascunho
      // foi enviado em outra aba). Atualiza só ao fechar, para dar tempo de ler a mensagem.
      router.refresh();
    }
    setError(null);
  }

  function handleConfirm() {
    setError(null);
    startTransition(async () => {
      let response: Response;
      try {
        response = await fetch(`/api/expenses/${expenseId}`, {
          method: "DELETE",
        });
      } catch {
        // O fetch só lança quando não chega resposta nenhuma (sem internet, servidor
        // fora do ar). Sem este catch, a tela inteira viraria a página de erro.
        setError("Não foi possível excluir a despesa.");
        return;
      }

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setError(body?.error?.message ?? "Não foi possível excluir a despesa.");
        return;
      }

      setOpen(false);
      // Busca a lista de novo no servidor: a linha excluída some sem recarregar a página.
      router.refresh();
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger render={<Button size="sm" variant="ghost" />}>
        <Trash2Icon />
        Excluir
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir este rascunho?</AlertDialogTitle>
          <AlertDialogDescription>
            “{description}” será excluído de vez. Essa ação não pode ser
            desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={handleConfirm}
            disabled={isPending}
          >
            {isPending ? "Excluindo…" : "Excluir"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
