import type { Role } from "@/generated/prisma/enums";

/**
 * Diz se o usuário tem um dos papéis informados. Função pura, sem sessão nem banco:
 * serve para páginas, route handlers e, mais tarde, para filtrar o menu lateral.
 * Sem usuário ou sem papéis informados, a resposta é sempre `false`.
 */
export function hasRole(
  user: { role: Role } | null | undefined,
  roles: readonly Role[],
): boolean {
  if (!user) {
    return false;
  }
  return roles.includes(user.role);
}
