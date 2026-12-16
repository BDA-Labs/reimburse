import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { requireRole } from "@/server/session";

export const metadata: Metadata = { title: "Pagamentos · Reimburse" };

// Conteúdo provisório: a fila de pagamento chega na issue #8.
export default function PayoutsPage() {
  return (
    <Suspense>
      <Payouts />
    </Suspense>
  );
}

async function Payouts() {
  await requireRole("FINANCE");
  return (
    <>
      <PageHeader
        title="Pagamentos"
        description="Despesas aprovadas que o financeiro precisa reembolsar."
      />
      <p className="text-sm text-muted-foreground">
        Em construção: em breve a fila de pagamento aparece aqui.
      </p>
    </>
  );
}
