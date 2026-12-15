import "server-only";

import { headers } from "next/headers";
import { forbidden as forbiddenPage, redirect } from "next/navigation";
import type { NextResponse } from "next/server";
import { cache } from "react";

import type { Role } from "@/generated/prisma/enums";
import { auth } from "@/lib/auth";
import { forbidden, unauthorized } from "@/lib/http";
import { hasRole } from "@/lib/roles";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

/**
 * Retorna o usuário logado, ou null. Envolvido no `cache` do React para que vários
 * componentes possam chamá-lo na mesma requisição e a sessão seja lida uma vez só.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return null;
  }

  const { id, name, email, role } = session.user;
  return { id, name, email, role: role as Role };
});

/** For pages: sends anonymous visitors to the login page. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

/**
 * Para páginas restritas a alguns papéis: quem não está logado vai para `/login`;
 * quem está logado mas não tem nenhum dos papéis recebe a página 403 (`forbidden.tsx`).
 * Chame dentro de um componente que esteja em `<Suspense>`, como o `requireUser()`.
 */
export async function requireRole(...roles: Role[]): Promise<CurrentUser> {
  const user = await requireUser();
  if (!hasRole(user, roles)) {
    forbiddenPage();
  }
  return user;
}

export type AuthorizeResult =
  { ok: true; user: CurrentUser } | { ok: false; response: NextResponse };

/**
 * Para route handlers: devolve o usuário logado ou a resposta de erro pronta.
 * Sem papéis informados, basta estar logado. Com papéis, o usuário precisa ter um deles.
 *
 *   const auth = await authorizeRequest("MANAGER");
 *   if (!auth.ok) return auth.response;
 */
export async function authorizeRequest(
  ...roles: Role[]
): Promise<AuthorizeResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, response: unauthorized() };
  }
  if (roles.length > 0 && !hasRole(user, roles)) {
    return { ok: false, response: forbidden() };
  }
  return { ok: true, user };
}
