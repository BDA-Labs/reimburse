import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";

// Renderizada quando uma página chama requireRole() e o usuário não tem o papel.
// Fica dentro do grupo (app) para manter o menu lateral e a barra superior.
export default function Forbidden() {
  return (
    <>
      <PageHeader
        title="Acesso negado"
        description="Você não tem permissão para ver esta página."
      />
      <div>
        <Link
          href="/expenses"
          className={buttonVariants({ variant: "outline" })}
        >
          <ArrowLeftIcon />
          Voltar para Minhas despesas
        </Link>
      </div>
    </>
  );
}
