# Workflow prompts

## Purpose
User-invoked commands for the recurring moments in a project's life: scoping a
feature, recording a decision, triaging a bug, gating a push, handing off a
session, catching up after one, and turning its lessons into lasting changes. Each is a skill with `disable-model-invocation: true`, so it runs only
when the user types it.

## What gets installed
- `.claude/skills/plan-feature/`: `/plan-feature <desc>` interviews the user, then writes `docs/plans/<date>-<slug>.md`.
- `.claude/skills/adr/`: `/adr <title>` writes a numbered ADR. `/adr supersede <n> <title>` replaces an old one.
- `.claude/skills/triage/`: `/triage <report>` reproduces the bug, finds the root cause, and proposes a fix and a regression test. Uses `{{TEST_COMMAND}}`.
- `.claude/skills/ship-check/`: `/ship-check` runs the full gate, reviews the diff, and gives a verdict. Uses `{{CHECK_COMMAND}}`.
- `.claude/skills/handoff/`: `/handoff` writes `docs/handoffs/<date>-<slug>.md` for the next session.
- `.claude/skills/catchup/`: `/catchup` recaps in plain words what changed since the user's last message and lists every decision waiting on them, with a pick. Read-only.
- `.claude/skills/reflect/`: `/reflect` turns the session's lessons into proposed edits to `CLAUDE.md`, `AGENTS.md` or a skill, and edits only what the user approves.
- `.claude/skills/correct/`: `/correct [mistake]` makes a repeated mistake impossible, at the highest level that works (architecture, types, a check, a test, then a doc rule), and proves the check fails on a real past mistake. Uses `{{CHECK_COMMAND}}`.

Members: `plan-feature`, `adr`, `triage`, `ship-check`, `handoff`, `catchup`, `reflect`, `correct`.

The ideas behind `catchup`, `reflect` and `correct` come from pstack (cursor/plugins, MIT) and mattpocock/skills (MIT); the text is ours.

## Install notes
- `{{CHECK_COMMAND}}`: see SEEDING.md § Placeholders. If there's no CI and no
  checks, don't install `ship-check`, and tell the user why. `correct` still
  works without one: drop its sentence about wiring the check in.
- `{{TEST_COMMAND}}`: the test suite alone. With no suite yet, rewrite
  triage's sentence to drop it, keeping the pointer to CLAUDE.md's run
  commands ("There is no test suite yet: reproduce through the app with the
  run commands in CLAUDE.md"), and record that under `adaptations`.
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
