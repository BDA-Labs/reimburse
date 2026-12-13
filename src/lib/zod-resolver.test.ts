import { describe, expect, it } from "vitest";
import { z } from "zod";

import { zodResolver } from "./zod-resolver";

const schema = z.object({
  name: z.string().trim().min(2, "Too short."),
  address: z.object({ city: z.string().min(1, "Required.") }),
});

const resolve = (values: unknown) =>
  zodResolver(schema)(values as z.input<typeof schema>, undefined, {
    fields: {},
    shouldUseNativeValidation: false,
  });

describe("zodResolver", () => {
  it("returns the parsed values when the input is valid", async () => {
    const result = await resolve({
      name: "  Ana  ",
      address: { city: "Recife" },
    });
    expect(result).toEqual({
      values: { name: "Ana", address: { city: "Recife" } },
      errors: {},
    });
  });

  it("returns one error per field, nested like the values", async () => {
    const result = await resolve({ name: "A", address: { city: "" } });
    expect(result.values).toEqual({});
    expect(result.errors).toEqual({
      name: { type: "too_small", message: "Too short." },
      address: { city: { type: "too_small", message: "Required." } },
    });
  });
});
