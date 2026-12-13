// Fills the local database with one user per role and a few expenses.
// Run with `npm run db:seed`. It wipes existing data first, so never point it at production.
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
  // Better Auth keeps the hashed password on a "credential" account linked to the user.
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
    "Ana Employee",
    "employee@reimburse.dev",
    "EMPLOYEE",
  );
  await createUser("Bruno Manager", "manager@reimburse.dev", "MANAGER");
  await createUser("Carla Finance", "finance@reimburse.dev", "FINANCE");

  await db.expense.createMany({
    data: [
      {
        description: "Taxi from the airport to the client office",
        amountCents: 8_750,
        category: "TRANSPORT",
        incurredOn: new Date("2026-11-03"),
        employeeId: employee.id,
      },
      {
        description: "Lunch with the client team",
        amountCents: 21_400,
        category: "MEALS",
        incurredOn: new Date("2026-11-04"),
        employeeId: employee.id,
      },
      {
        description: "Hotel, two nights",
        amountCents: 96_000,
        category: "LODGING",
        incurredOn: new Date("2026-11-05"),
        employeeId: employee.id,
      },
    ],
  });

  console.log(`Seeded 3 users (password: ${SEED_PASSWORD}) and 3 expenses.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
