# /steward: PR stewardship conventions

## Purpose
When a Claude Code session watches a pull request, it applies built-in rules
for CI, conflicts and review, and reads `.claude/skills/steward/SKILL.md` from
the PR's branch for the repo's own conventions. This skill is that file: the
check to run before a push, how to tell a PR's own failure from someone
else's, what always goes to the owner, and how to merge when asked. It also
gives the user `/steward dependabot`, which brings open Dependabot PRs to
merge-ready in a safe merge order without merging them.

## What gets installed
- `.claude/skills/steward/SKILL.md`: read by sessions acting on PR activity;
  user-invoked as `/steward`, `/steward check <pr>` or `/steward dependabot`.

## Install notes
- `{{CHECK_COMMAND}}`: as SEEDING.md § Placeholders.
- `{{FLAKE_POLICY}}`: where the repo's flaky-test policy lives, as a path and
  section (`` `docs/test-strategy.md` §7 ``) or a short clause. Look in the
  test docs, `CONTRIBUTING.md` and CI config for a quarantine list or retry
  rule. With none, write "the repo's CLAUDE.md, or the owner when it says
  nothing".
- `{{MERGE_METHOD}}`: `squash`, `merge` or `rebase`, from the repo settings
  (`allow_squash_merge` and so on) or, failing that, the last ten merged PRs.
  When only one method is allowed, that one.
- If the repo has no Dependabot config (`.github/dependabot.yml`), drop the
  **Dependabot** section, `dependabot` from `argument-hint` and the
  description, and say so in the plan.
- Adapt the owner's-call list to the repo: drop items that don't exist there
  (no CSP in a CLI), and name the repo's own reserved decisions if its
  `CLAUDE.md` or `AGENTS.md` lists them.

## Interview
None.

## After install
Sessions that watch a PR pick this up from the PR's branch, so it applies
once it's on the default branch and the branch was cut after that. Run
`/steward dependabot` when Dependabot PRs pile up. It reports a table and a
merge order; say "merge them" to have it merge in that order, one at a time.
