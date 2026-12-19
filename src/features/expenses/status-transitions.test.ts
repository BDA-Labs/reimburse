import { describe, expect, it } from "vitest";

import type { ExpenseStatus } from "@/generated/prisma/enums";

import {
  canDelete,
  canTransition,
  EXPENSE_STATUS_TRANSITIONS,
  statusesThatCanMoveTo,
} from "./status-transitions";

const ALL_STATUSES = Object.keys(EXPENSE_STATUS_TRANSITIONS) as ExpenseStatus[];

describe("canTransition", () => {
  it("permite enviar um rascunho", () => {
    expect(canTransition("DRAFT", "SUBMITTED")).toBe(true);
  });

  it("não deixa um rascunho pular a revisão", () => {
    expect(canTransition("DRAFT", "APPROVED")).toBe(false);
    expect(canTransition("DRAFT", "REJECTED")).toBe(false);
    expect(canTransition("DRAFT", "PAID")).toBe(false);
  });

  it("não deixa uma despesa enviada voltar a ser rascunho", () => {
    expect(canTransition("SUBMITTED", "DRAFT")).toBe(false);
  });

  it("permite aprovar ou rejeitar uma despesa enviada", () => {
    expect(canTransition("SUBMITTED", "APPROVED")).toBe(true);
    expect(canTransition("SUBMITTED", "REJECTED")).toBe(true);
  });

  it("permite pagar uma despesa aprovada", () => {
    expect(canTransition("APPROVED", "PAID")).toBe(true);
  });

  it.each(ALL_STATUSES)("não permite ir de %s para ele mesmo", (status) => {
    expect(canTransition(status, status)).toBe(false);
  });

  it.each(["REJECTED", "PAID"] as const)("trata %s como final", (status) => {
    for (const to of ALL_STATUSES) {
      expect(canTransition(status, to)).toBe(false);
    }
  });
});

describe("statusesThatCanMoveTo", () => {
  it("só rascunhos podem ser enviados", () => {
    expect(statusesThatCanMoveTo("SUBMITTED")).toEqual(["DRAFT"]);
  });

  it("só despesas aprovadas podem ser pagas", () => {
    expect(statusesThatCanMoveTo("PAID")).toEqual(["APPROVED"]);
  });

  it("nada volta a ser rascunho", () => {
    expect(statusesThatCanMoveTo("DRAFT")).toEqual([]);
  });
});

describe("canDelete", () => {
  it("permite excluir um rascunho", () => {
    expect(canDelete("DRAFT")).toBe(true);
  });

  it.each(["SUBMITTED", "APPROVED", "REJECTED", "PAID"] as const)(
    "não permite excluir uma despesa %s",
    (status) => {
      expect(canDelete(status)).toBe(false);
    },
  );
});
