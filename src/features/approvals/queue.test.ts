import { describe, expect, it } from "vitest";

import { type ApprovalQueueRow, buildApprovalQueue } from "./queue";

function row(overrides: Partial<ApprovalQueueRow>): ApprovalQueueRow {
  return {
    id: "expense-1",
    description: "Táxi",
    amountCents: 8_750,
    category: "TRANSPORT",
    incurredOn: new Date("2026-11-03"),
    createdAt: new Date("2026-11-10T12:00:00.000Z"),
    employee: { id: "user-1", name: "Ana Souza" },
    ...overrides,
  };
}

describe("buildApprovalQueue", () => {
  it("devolve uma fila vazia quando não há despesas enviadas", () => {
    expect(buildApprovalQueue([])).toEqual([]);
  });

  it("converte a linha do banco no DTO, com a data como YYYY-MM-DD", () => {
    expect(buildApprovalQueue([row({})])).toEqual([
      {
        id: "expense-1",
        description: "Táxi",
        amountCents: 8_750,
        category: "TRANSPORT",
        incurredOn: "2026-11-03",
        createdAt: "2026-11-10T12:00:00.000Z",
        employee: { id: "user-1", name: "Ana Souza" },
      },
    ]);
  });

  it("ordena das despesas mais antigas para as mais novas", () => {
    const queue = buildApprovalQueue([
      row({ id: "nova", incurredOn: new Date("2026-11-20") }),
      row({ id: "antiga", incurredOn: new Date("2026-10-01") }),
      row({ id: "meio", incurredOn: new Date("2026-11-05") }),
    ]);
    expect(queue.map((item) => item.id)).toEqual(["antiga", "meio", "nova"]);
  });

  it("no empate da data, a cadastrada primeiro vem antes", () => {
    const queue = buildApprovalQueue([
      row({ id: "depois", createdAt: new Date("2026-11-10T15:00:00Z") }),
      row({ id: "antes", createdAt: new Date("2026-11-10T09:00:00Z") }),
    ]);
    expect(queue.map((item) => item.id)).toEqual(["antes", "depois"]);
  });

  it("mantém despesas de colaboradores diferentes, cada uma com o seu nome", () => {
    const queue = buildApprovalQueue([
      row({ id: "a", employee: { id: "user-1", name: "Ana Souza" } }),
      row({
        id: "b",
        incurredOn: new Date("2026-11-04"),
        employee: { id: "user-2", name: "Eduardo Rocha" },
      }),
    ]);
    expect(queue.map((item) => item.employee.name)).toEqual([
      "Ana Souza",
      "Eduardo Rocha",
    ]);
  });
});
