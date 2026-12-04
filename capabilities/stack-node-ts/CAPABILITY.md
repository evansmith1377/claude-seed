# Node and TypeScript

## Purpose
The Node ecosystem offers several answers to every question, and every repo picking its own makes them hard to share code or habits between. This section fixes the answers, including the owner's rule against Vercel products, with a reason for each.

## What gets installed
- `CLAUDE.md` (or `AGENTS.md`): inserted section `<!-- seed:stack-node-ts -->` with the stack's rules, each with its reason.

## Install notes
- **The no-Vercel bullet stays as written.** If the repo already uses a product it names (Next.js, Auth.js, Svelte), keep the bullet. Add one line under it naming the product as legacy, with a pointer to the migration plan if one exists. Record that under `adaptations`, and raise the migration in the after-install summary. Never rewrite the app during seeding.
- Name the toolkit the repo uses (Drizzle, Prisma, raw SQL) in the SQL bullet. Drop the Testcontainers sentence when the repo has no database.
- A repo with no dependencies by design keeps that rule and uses `node:test`. Don't add zod or vitest to it.
- **Existing equivalent:** a CLAUDE.md that already pins the stack in more detail. Skip the bullets it covers.
- Put the section after the repo's own facts (commands, layout, rules) and before the house-style working agreements, so repo-specific rules come first.

## Interview
None.

## After install
CLAUDE.md is loaded at session start. The rules apply from the next session.
Edit the section freely. On update, your edits are shown as drift and kept
unless you choose otherwise.
