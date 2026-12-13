import type { FieldErrors, FieldValues, Resolver } from "react-hook-form";
import type { z } from "zod";

/**
 * Connects a Zod schema to react-hook-form: `useForm({ resolver: zodResolver(schema) })`.
 * On success the form receives the parsed data (trimmed, transformed); on failure each
 * field gets the first message Zod reported for it.
 *
 * We keep this small helper instead of `@hookform/resolvers`, whose optional peer
 * dependencies break `npm ci`.
 */
export function zodResolver<Schema extends z.ZodType<unknown, FieldValues>>(
  schema: Schema,
): Resolver<z.input<Schema>, unknown, z.output<Schema>> {
  return async (values) => {
    const result = await schema.safeParseAsync(values);
    if (result.success) {
      return { values: result.data, errors: {} };
    }

    const errors: Record<string, unknown> = {};
    for (const issue of result.error.issues) {
      // Nested paths (["address", "city"]) become nested error objects, as react-hook-form expects.
      let target = errors;
      issue.path.forEach((key, index) => {
        const name = String(key);
        if (index === issue.path.length - 1) {
          target[name] ??= { type: issue.code, message: issue.message };
        } else {
          target = (target[name] ??= {}) as Record<string, unknown>;
        }
      });
    }

    return { values: {}, errors: errors as FieldErrors<z.input<Schema>> };
  };
}
