# Reimburse

A corporate expense reimbursement system. Employees register what they spent, managers approve or reject it, and finance pays it back.

## Stack

Next.js (App Router, TypeScript), Postgres, Prisma, Better Auth, Tailwind CSS with shadcn/ui, Zod, react-hook-form, Vitest. Deployed on Vercel.

## Running locally

You need Node.js 24 (run `nvm use` to pick the version in `.nvmrc`) and Docker.

```bash
npm install
cp .env.example .env          # then replace BETTER_AUTH_SECRET with `openssl rand -base64 32`
npm run db:up                    # starts Postgres in Docker
npm run db:migrate               # creates the tables
npm run db:seed                  # adds demo users and expenses
npm run dev
```

Open http://localhost:3000 and sign in with one of the demo users. They all use the password `password123`.

| Email                     | Role     |
| ------------------------- | -------- |
| `employee@reimburse.dev`  | Employee |
| `employee2@reimburse.dev` | Employee |
| `manager@reimburse.dev`   | Manager  |
| `finance@reimburse.dev`   | Finance  |

## Scripts

| Command                              | What it does                                                          |
| ------------------------------------ | --------------------------------------------------------------------- |
| `npm run dev`                        | Starts the dev server                                                 |
| `npm test` / `npm run test:watch`    | Runs unit tests                                                       |
| `npm run lint` / `npm run typecheck` | Static checks                                                         |
| `npm run format`                     | Formats every file with Prettier                                      |
| `npm run db:migrate`                 | Applies migrations, or creates one after you change the Prisma schema |
| `npm run db:generate`                | Regenerates the Prisma client after a schema change                   |
| `npm run db:seed`                    | Wipes the local data and inserts the demo data again                  |
| `npm run db:reset`                   | Drops the local database, re-runs every migration and the seed        |
| `npm run db:studio`                  | Opens Prisma Studio to browse the data                                |

## Project structure

```
prisma/
  schema.prisma          database schema (domain models + Better Auth models)
  migrations/            generated SQL migrations, committed
  seed.ts                demo data
src/
  app/                   routes: pages and API route handlers
    (app)/               pages that need a signed-in user, sharing the app header
    api/                 REST endpoints
    login/
  features/<feature>/    everything about one part of the domain
    schema.ts            Zod schemas: request validation and form types
    service.ts           database access and business rules (server only)
    components/          UI used by that feature
  components/ui/         shadcn/ui components (generated, edit with care)
  lib/                   shared helpers: db client, auth, money, dates, HTTP errors
  server/                server-only helpers, such as the current session
  proxy.ts               redirects signed-out visitors away from private pages
```

`src/features/expenses` is the reference implementation: when you build something new, follow the same path from schema to service to route handler to page.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening your first pull request.
