// Todo valor no app é um inteiro em centavos. Converta só nas bordas:
// ao ler o que o usuário digitou e ao exibir um valor.

export const CURRENCY = "BRL";

const formatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: CURRENCY,
});

export function formatCents(cents: number): string {
  return formatter.format(cents / 100);
}

/**
 * Converte o que a pessoa digita num campo de valor ("12", "12,5", "12.50") em centavos.
 * Retorna null quando o texto não é um valor positivo válido.
 */
export function parseAmountToCents(input: string): number | null {
  const normalized = input.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }

  const [whole, fraction = ""] = normalized.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return cents > 0 ? cents : null;
}
