# Docs move with the code

## Purpose
Agents change behavior and leave the docs describing the old one. Several repos
wrote the same rule by hand to stop that. This installs the rule, with a
where-to-update table built from the target's actual docs, and optionally a
pull-request reminder that warns, without failing, when source changes arrive
with no docs.

## What gets installed
- `CLAUDE.md` (or `AGENTS.md`): inserted section with the rule and the where-to-update table. Member `rule`.
- `.github/workflows/docs-check.yml`: posts one sticky reminder comment on a PR that changes source but no docs, and deletes it once docs land. Skipped by the `skip-docs-check` label or a `Skip-Docs-Check:` commit trailer. Member `docs-check`.

## Install notes
- **The where-to-update table.** Replace the default row with real rows from
  the survey, one per area: what kind of change it is, then the doc files to
  update, for example `| A CLI flag or exit code | docs/cli.md, README.md,
  CHANGELOG.md |`. Use only docs that exist. Keep the default row only when
  the repo has nothing beyond a README. Record the rows under `adaptations`.
- If the target has no `CHANGELOG.md` and the user doesn't want one, drop the
  CHANGELOG bullet and remove `CHANGELOG.md` from the table. If its changelog
  uses another heading for unreleased work, name that heading instead of
  `## [Unreleased]`.
- Only for `docs-check`: `{{SOURCE_PATTERN}}` is the body of a JavaScript
  regex literal matched against changed paths, covering the code whose behavior the docs describe, such as
  `^src\/` or `^(apps|packages)\/[^/]+\/src\/`. Escape every `/` as `\/`.
- `docs-check` needs the `skip-docs-check` label to exist for the escape hatch.
  Tell the user to create it, or offer `gh label create skip-docs-check`, which
  asks first.
- **Narrow `docTargets` to the docs the rule is about.** If the user-facing
  docs are one tree (a Zensical or MkDocs site in `docs/enduser/docs/`, say), match that
  tree, not all of `docs/`, or edits to developer notes silence the reminder.
  Each entry pairs a pattern with how the reminder names it. Record the change
  under `adaptations`.
- **The docs-site bullet.** If the target deliberately builds its docs with
  another generator (Sphinx, Docusaurus), drop the bullet so a second one
  doesn't appear, and record that under `adaptations`. If it has an MkDocs
  site, keep the bullet and offer the Zensical move in the after-install
  summary. Don't migrate the site during seeding.
- **Existing equivalent:** a docs rule already in CLAUDE.md or AGENTS.md. Skip
  the `rule` member, and offer only `docs-check` if the repo has no reminder.

## Interview
- **Install the PR reminder too?** Options: *Yes, warn on PRs (Recommended)*;
  *No, the rule in CLAUDE.md is enough*. Recommend it when the repo uses PRs.

## After install
The rule applies from the next session. The reminder starts on PRs opened
after the workflow reaches the default branch, because `pull_request_target`
runs the default branch's copy.
