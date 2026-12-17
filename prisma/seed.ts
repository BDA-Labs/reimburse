// Popula o banco local com usuários de cada papel e algumas despesas.
// Rode com `npm run db:seed`. Ele apaga os dados existentes antes, então nunca aponte para produção.
import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";

import { PrismaClient } from "../src/generated/prisma/client";
import type { Role } from "../src/generated/prisma/enums";

const SEED_PASSWORD = "password123";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function createUser(name: string, email: string, role: Role) {
  const id = crypto.randomUUID();
  // O Better Auth guarda o hash da senha numa conta "credential" ligada ao usuário.
  return db.user.create({
    data: {
      id,
      name,
      email,
      role,
      emailVerified: true,
      accounts: {
        create: {
          id: crypto.randomUUID(),
          accountId: id,
          providerId: "credential",
          password: await hashPassword(SEED_PASSWORD),
        },
      },
    },
  });
}

async function main() {
  await db.expense.deleteMany();
  await db.session.deleteMany();
  await db.account.deleteMany();
  await db.user.deleteMany();

  const employee = await createUser(
    "Ana Souza",
    "employee@reimburse.dev",
    "EMPLOYEE",
  );
  const secondEmployee = await createUser(
    "Eduardo Rocha",
    "employee2@reimburse.dev",
    "EMPLOYEE",
  );
  await createUser("Bruno Lima", "manager@reimburse.dev", "MANAGER");
  await createUser("Carla Dias", "finance@reimburse.dev", "FINANCE");

  await db.expense.createMany({
    data: [
      {
        description: "Táxi do aeroporto até o escritório do cliente",
        amountCents: 8_750,
        category: "TRANSPORT",
        incurredOn: new Date("2026-11-03"),
        employeeId: employee.id,
      },
      {
        description: "Almoço com o time do cliente",
        amountCents: 21_400,
        category: "MEALS",
        incurredOn: new Date("2026-11-04"),
        employeeId: employee.id,
      },
      {
        description: "Hotel, duas diárias",
        amountCents: 96_000,
        category: "LODGING",
        incurredOn: new Date("2026-11-05"),
        employeeId: employee.id,
      },
      // Despesas já enviadas, para a fila de aprovação do gestor não ficar vazia.
      {
        description: "Passagem aérea para a reunião em São Paulo",
        amountCents: 64_390,
        category: "TRAVEL",
        incurredOn: new Date("2026-10-28"),
        status: "SUBMITTED",
        employeeId: employee.id,
      },
      {
        description: "Jantar com o cliente após a reunião",
        amountCents: 18_250,
        category: "MEALS",
        incurredOn: new Date("2026-10-29"),
        status: "SUBMITTED",
        employeeId: employee.id,
      },
      {
        description: "Cabo HDMI e adaptador para a sala de reunião",
        amountCents: 12_990,
        category: "SUPPLIES",
        incurredOn: new Date("2026-10-30"),
        status: "SUBMITTED",
        employeeId: secondEmployee.id,
      },
      {
        description: "Uber para a visita técnica",
        amountCents: 4_380,
        category: "TRANSPORT",
        incurredOn: new Date("2026-11-06"),
        status: "SUBMITTED",
        employeeId: secondEmployee.id,
      },
    ],
  });

  // Despesas já aprovadas, prontas para o financeiro reembolsar.
  await db.expense.createMany({
    data: [
      {
        description: "Passagem aérea para a reunião com o cliente",
        amountCents: 132_990,
        category: "TRAVEL",
        incurredOn: new Date("2026-10-20"),
        status: "APPROVED",
        employeeId: employee.id,
      },
      {
        description: "Jantar durante a viagem",
        amountCents: 7_830,
        category: "MEALS",
        incurredOn: new Date("2026-10-21"),
        status: "APPROVED",
        employeeId: employee.id,
      },
      {
        description: "Uber até o coworking",
        amountCents: 3_215,
        category: "TRANSPORT",
        incurredOn: new Date("2026-10-28"),
        status: "APPROVED",
        employeeId: secondEmployee.id,
      },
      {
        description: "Cabo HDMI e adaptador USB-C",
        amountCents: 15_990,
        category: "SUPPLIES",
        incurredOn: new Date("2026-11-02"),
        status: "APPROVED",
        employeeId: secondEmployee.id,
      },
      {
        description: "Estacionamento no evento",
        amountCents: 4_500,
        category: "TRANSPORT",
        incurredOn: new Date("2026-11-06"),
        status: "APPROVED",
        employeeId: secondEmployee.id,
      },
    ],
  });

  console.log(`Seeded 4 users (password: ${SEED_PASSWORD}) and 12 expenses.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
