# Contributing

We work the way most product teams do: every change starts from an issue and reaches `main` through a reviewed pull request.

## 1. Pick an issue

Work is tracked on the [Reimburse board](https://github.com/orgs/BDA-Labs/projects/1), in four columns: **Todo → In progress → In review → Done**. Higher **Priority** goes first.

Take an issue assigned to you, or assign it to yourself, and move its card to **In progress**. That is the only move you make by hand. Then read the issue whole. If the acceptance criteria are unclear, ask in the issue before writing code. Asking early is part of the job.

The board moves the rest on its own:

| When                                     | The card goes to |
| ---------------------------------------- | ---------------- |
| A new issue is opened                    | **Todo**         |
| A PR that says `Closes #n` is opened     | **In review**    |
| The PR is merged, or the issue is closed | **Done**         |

## 2. Create a branch

Branch off an up-to-date `main`, named `<issue-number>-<short-description>`:

```bash
git switch main && git pull
git switch -c 12-submit-expense
```

## 3. Commit

Write [Conventional Commits](https://www.conventionalcommits.org/) in English, in the imperative:

```
feat: let employees submit a draft expense
fix: reject expenses dated in the future
test: cover amount parsing edge cases
refactor: extract expense status transitions
docs: explain how to reset the local database
chore: update dependencies
```

Commit small, coherent steps. You can tidy the history before opening the PR.

## 4. Open a pull request

- Push the branch and open a PR that fills in the template. Write `Closes #12` so the PR is linked to the issue: the card moves to **In review**, and the issue closes when the PR merges.
- Keep PRs small: one issue per PR. If a PR grows past about 400 changed lines, split it.
- Open a **draft** PR early if you want feedback before it is finished.
- CI must be green: format, lint, typecheck, tests, build. Run `npm run format && npm run lint && npm run typecheck && npm test` before pushing.
- Every PR gets a Vercel preview deployment. Use it to check your change, and share the link with reviewers.

## 5. Review

- Review each other's PRs: every PR should get a review from another junior. To merge, a PR also needs the tech lead's approval (`.github/CODEOWNERS`), so ask for it once a teammate has reviewed.
- As a reviewer: run the change or open the preview, check the acceptance criteria, and leave comments that explain _why_. Prefix optional suggestions with `nit:`.
- As an author: answer every comment, either with a change or with a reason. Resolve a thread once it is addressed.
- The author merges with **Squash and merge** once the PR is approved, then deletes the branch. The card moves to **Done** by itself.

## Changing the database

1. Edit `prisma/schema.prisma`.
2. Run `npm run db:migrate -- --name <what-changed>` to create and apply the migration, then `npm run db:generate` to update the Prisma client.
3. Commit the schema and the new folder under `prisma/migrations/` together.
4. If the demo data needs it, update `prisma/seed.ts`.

Never edit a migration that is already on `main`: create a new one.

## Daily update

Post a short async update every working day:

- What I did yesterday
- What I will do today
- Anything blocking me
