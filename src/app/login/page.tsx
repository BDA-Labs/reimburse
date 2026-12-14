import type { Metadata } from "next";

import { BrandMark } from "@/components/layout/brand";
import { ExpenseStatusBadge } from "@/features/expenses/components/expense-status-badge";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar · Reimburse" };

// O ciclo de vida de uma despesa, usado como apresentação do produto.
const LIFECYCLE = ["DRAFT", "SUBMITTED", "APPROVED", "PAID"] as const;

export default function LoginPage() {
  return (
    <main className="grid flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <section className="hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2.5 font-semibold">
          <BrandMark />
          Reimburse
        </div>
        <div className="flex max-w-md flex-col gap-6">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight text-balance">
            Gastou a trabalho? Receba de volta sem correr atrás de ninguém.
          </h2>
          <p className="text-sidebar-foreground/70">
            Você registra a despesa, seu gestor aprova e o financeiro paga. Dá
            para acompanhar em que pé ela está a cada etapa.
          </p>
          <ol className="flex flex-wrap items-center gap-2">
            {LIFECYCLE.map((status, index) => (
              <li key={status} className="flex items-center gap-2">
                {index > 0 && (
                  <span
                    aria-hidden
                    className="h-px w-4 bg-sidebar-foreground/30"
                  />
                )}
                <ExpenseStatusBadge status={status} />
              </li>
            ))}
          </ol>
        </div>
        <p className="text-xs text-sidebar-foreground/50">
          Feito pela BDA-Labs
        </p>
      </section>
      <section className="flex items-center justify-center p-6">
        <LoginForm />
      </section>
    </main>
  );
}
