import { describe, expect, it } from "vitest";

import { Role } from "@/generated/prisma/enums";

import { hasRole } from "./roles";

describe("hasRole", () => {
  it("aceita quando o papel do usuário é o único informado", () => {
    expect(hasRole({ role: Role.MANAGER }, [Role.MANAGER])).toBe(true);
  });

  it("aceita quando o papel do usuário é um dos informados", () => {
    expect(hasRole({ role: Role.FINANCE }, [Role.MANAGER, Role.FINANCE])).toBe(
      true,
    );
  });

  it("recusa quando o papel do usuário não está entre os informados", () => {
    expect(hasRole({ role: Role.EMPLOYEE }, [Role.MANAGER, Role.FINANCE])).toBe(
      false,
    );
  });

  it("recusa quando nenhum papel é informado", () => {
    expect(hasRole({ role: Role.MANAGER }, [])).toBe(false);
  });

  it.each([null, undefined])("recusa quando não há usuário (%s)", (user) => {
    expect(hasRole(user, [Role.EMPLOYEE, Role.MANAGER, Role.FINANCE])).toBe(
      false,
    );
  });
});
