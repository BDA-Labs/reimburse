import { describe, expect, it } from "vitest";
import { z } from "zod";

import { zodResolver } from "./zod-resolver";

const schema = z.object({
  name: z.string().trim().min(2, "Curto demais."),
  address: z.object({ city: z.string().min(1, "Obrigatório.") }),
});

const resolve = (values: unknown) =>
  zodResolver(schema)(values as z.input<typeof schema>, undefined, {
    fields: {},
    shouldUseNativeValidation: false,
  });

describe("zodResolver", () => {
  it("retorna os valores processados quando a entrada é válida", async () => {
    const result = await resolve({
      name: "  Ana  ",
      address: { city: "Recife" },
    });
    expect(result).toEqual({
      values: { name: "Ana", address: { city: "Recife" } },
      errors: {},
    });
  });

  it("retorna um erro por campo, aninhado como os valores", async () => {
    const result = await resolve({ name: "A", address: { city: "" } });
    expect(result.values).toEqual({});
    expect(result.errors).toEqual({
      name: { type: "too_small", message: "Curto demais." },
      address: { city: { type: "too_small", message: "Obrigatório." } },
    });
  });
});
