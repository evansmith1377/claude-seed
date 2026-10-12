# Implementation roster

## Purpose
Specialist engineers the main agent can hand a well-scoped task to: frontend,
backend, data, and platform. Each reads the repo's conventions first, follows
them, verifies its own work, and reports what it changed.

## What gets installed
- `.claude/agents/frontend-engineer.md`: UI, styling, client state, browser APIs.
- `.claude/agents/backend-engineer.md`: endpoints, services, jobs, integrations.
- `.claude/agents/data-engineer.md`: schema, migrations, queries, backfills.
- `.claude/agents/platform-engineer.md`: CI/CD, containers, IaC, hooks, dev tooling.

Members: `frontend-engineer`, `backend-engineer`, `data-engineer`, `platform-engineer`.

## Install notes
Offer only members whose layer exists in the target. A static site has no use
for `data-engineer`, and a CLI library has no use for `frontend-engineer`. These
agents have full tool access (no `tools:` line) because they edit code.

## Interview
None. Member selection covers it.

## After install
Restart the session. These work best on tasks with acceptance criteria, such as
a step from a `/plan-feature` plan.
