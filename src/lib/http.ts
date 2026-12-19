import { NextResponse } from "next/server";
import { z } from "zod";

/**
 * Todo erro da API tem o mesmo formato, para o cliente tratar erros num lugar só:
 * { "error": { "code": "VALIDATION_ERROR", "message": "...", "details": { ... } } }
 */
export function jsonError(
  status: number,
  code: string,
  message: string,
  details?: unknown,
) {
  return NextResponse.json({ error: { code, message, details } }, { status });
}

export function unauthorized() {
  return jsonError(401, "UNAUTHORIZED", "Você precisa estar logado.");
}

export function forbidden() {
  return jsonError(403, "FORBIDDEN", "Você não tem permissão para fazer isso.");
}

/**
 * Também é usado quando o recurso existe mas é de outra pessoa: responder 403
 * revelaria que ele existe.
 */
export function notFound(message = "Não encontrado.") {
  return jsonError(404, "NOT_FOUND", message);
}

/** A ação não vale para o status atual da despesa (por exemplo, excluir algo já enviado). */
export function invalidStatus(message: string) {
  return jsonError(409, "INVALID_STATUS", message);
}

export function validationError(
  error: z.ZodError,
  message = "O corpo da requisição é inválido.",
) {
  return jsonError(
    400,
    "VALIDATION_ERROR",
    message,
    z.flattenError(error).fieldErrors,
  );
}

export function invalidJson() {
  return jsonError(
    400,
    "INVALID_JSON",
    "O corpo da requisição precisa ser um JSON válido.",
  );
}
