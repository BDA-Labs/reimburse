import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { requireRole } from "@/server/session";

export const metadata: Metadata = { title: "Aprovações · Reimburse" };

// Conteúdo provisório: a fila de aprovação chega na issue #6.
export default function ApprovalsPage() {
  return (
    <Suspense>
      <Approvals />
    </Suspense>
  );
}

async function Approvals() {
  await requireRole("MANAGER");
  return (
    <>
      <PageHeader
        title="Aprovações"
        description="Despesas enviadas pelos colaboradores, esperando a sua revisão."
      />
      <p className="text-sm text-muted-foreground">
        Em construção: em breve a fila de aprovação aparece aqui.
      </p>
    </>
  );
}
