import { NextResponse } from "next/server";
import { z } from "zod";

/**
 * Every API error uses the same shape, so clients can handle errors in one place:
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
  return jsonError(401, "UNAUTHORIZED", "You must be signed in.");
}

export function forbidden() {
  return jsonError(403, "FORBIDDEN", "You are not allowed to do this.");
}

export function validationError(error: z.ZodError) {
  return jsonError(
    400,
    "VALIDATION_ERROR",
    "The request body is invalid.",
    z.flattenError(error).fieldErrors,
  );
}

export function invalidJson() {
  return jsonError(400, "INVALID_JSON", "The request body must be valid JSON.");
}
