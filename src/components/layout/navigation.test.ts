import { describe, expect, it } from "vitest";

import { NAV_SECTIONS, filterNavByRole, findNavLocation } from "./navigation";

// Os títulos visíveis, seção por seção, para comparar de forma legível.
function visibleTitles(role: Parameters<typeof filterNavByRole>[1]) {
  return filterNavByRole(NAV_SECTIONS, role).map((section) => ({
    section: section.title,
    items: section.items.map((item) => item.title),
  }));
}

const despesas = {
  section: "Despesas",
  items: ["Minhas despesas", "Nova despesa"],
};

describe("filterNavByRole", () => {
  it("colaborador vê só as despesas", () => {
    expect(visibleTitles("EMPLOYEE")).toEqual([despesas]);
  });

  it("gestor vê também as aprovações", () => {
    expect(visibleTitles("MANAGER")).toEqual([
      despesas,
      { section: "Gestão", items: ["Aprovações"] },
    ]);
  });

  it("financeiro vê também os pagamentos", () => {
    expect(visibleTitles("FINANCE")).toEqual([
      despesas,
      { section: "Financeiro", items: ["Pagamentos"] },
    ]);
  });

  it("sem papel, mostra só os itens abertos a todos", () => {
    expect(visibleTitles(null)).toEqual([despesas]);
  });

  it("não altera a lista original", () => {
    filterNavByRole(NAV_SECTIONS, "EMPLOYEE");
    expect(NAV_SECTIONS).toHaveLength(3);
  });
});

describe("findNavLocation", () => {
  it.each([
    ["/approvals", "Gestão", "Aprovações"],
    ["/payouts", "Financeiro", "Pagamentos"],
  ])("acha a seção e o título de %s", (pathname, section, title) => {
    const location = findNavLocation(pathname);
    expect(location?.section.title).toBe(section);
    expect(location?.item.title).toBe(title);
  });
});
