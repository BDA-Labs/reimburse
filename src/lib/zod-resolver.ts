import type { FieldErrors, FieldValues, Resolver } from "react-hook-form";
import type { z } from "zod";

/**
 * Liga um schema Zod ao react-hook-form: `useForm({ resolver: zodResolver(schema) })`.
 * Em caso de sucesso o form recebe os dados já processados (com trim, transformados);
 * em caso de falha cada campo recebe a primeira mensagem que o Zod reportou para ele.
 *
 * Usamos este helper pequeno em vez do `@hookform/resolvers`, cujas peer dependencies
 * opcionais quebram o `npm ci`.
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
      // Caminhos aninhados (["address", "city"]) viram objetos de erro aninhados, como o react-hook-form espera.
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
