# Workflow prompts

## Purpose
User-invoked commands for the recurring moments in a project's life: scoping a
feature, recording a decision, triaging a bug, gating a push, and handing off a
session. Each is a skill with `disable-model-invocation: true`, so it runs only
when the user types it.

## What gets installed
- `.claude/skills/plan-feature/`: `/plan-feature <desc>` interviews the user, then writes `docs/plans/<date>-<slug>.md`.
- `.claude/skills/adr/`: `/adr <title>` writes a numbered ADR. `/adr supersede <n> <title>` replaces an old one.
- `.claude/skills/triage/`: `/triage <report>` reproduces the bug, finds the root cause, and proposes a fix and a regression test. Uses `{{TEST_COMMAND}}`.
- `.claude/skills/ship-check/`: `/ship-check` runs the full gate, reviews the diff, and gives a verdict. Uses `{{CHECK_COMMAND}}`.
- `.claude/skills/handoff/`: `/handoff` writes `docs/handoffs/<date>-<slug>.md` for the next session.

Members: `plan-feature`, `adr`, `triage`, `ship-check`, `handoff`.

## Install notes
- `{{CHECK_COMMAND}}`: the one command that runs everything CI gates on (lint,
  typecheck, tests). Use an existing aggregate script or target if there is
  one. If there isn't, propose adding one (a `check` script, a `make check`
  target) in the plan, so the chain lives in one place instead of being copied
  into every file that names it. Chain with `&&` in CI's order only if the
  user declines. If there's no CI and no checks, don't install `ship-check`,
  and tell the user why.
- CI steps that can't run locally (a smoke test against a deployed stack,
  validating production config inside a container) are part of the gate but
  not of `{{CHECK_COMMAND}}`. List them in the plan; `/ship-check` reports
  them as not run.
- `{{TEST_COMMAND}}`: the test suite alone.
- If the target already keeps plans, ADRs, or notes in other folders, edit the
  paths in those skills to match.
- If the target already has a command with the same name in `.claude/skills/`
  or `.claude/commands/`, skip ours and say so.

## Interview
- **Where should plans and handoffs live?** Only ask if the survey is
  ambiguous. Options: *`docs/plans/` and `docs/handoffs/` (Recommended)*;
  *Chat only, no files*; *Another folder*.

## After install
Type `/` in a session to see the commands.
