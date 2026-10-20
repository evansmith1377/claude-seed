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

Members: `rule`, `docs-check`.

## Install notes
- `{{DOCS_MAP}}`: replace the placeholder row with real rows from the survey,
  one per area: what kind of change it is, then the doc files to update. For
  example `| A CLI flag or exit code | docs/cli.md, README.md, CHANGELOG.md |`.
  Use only docs that exist. If the target has no docs beyond a README, a
  single row is enough (`| Anything user-visible | README.md, CHANGELOG.md |`).
- Drop the CHANGELOG bullet if the target has no `CHANGELOG.md` and the user
  doesn't want one.
- `{{SOURCE_PATTERN}}`: a JavaScript regex source matched against changed
  paths, covering the code whose behavior the docs describe, such as
  `^src/` or `^(apps|packages)/[^/]+/src/`. Escape backslashes for a
  single-quoted JS string.
- `docs-check` needs the `skip-docs-check` label to exist for the escape hatch.
  Tell the user to create it, or offer `gh label create skip-docs-check`, which
  asks first.
- If the target's docs live outside `docs/` (an MkDocs site in
  `docs/enduser/docs/`, for instance), adjust `docTargets` in the workflow (each
  entry pairs a pattern with how the reminder names it) and
  record it under `adaptations`.

## Interview
- **Install the PR reminder too?** Options: *Yes, warn on PRs (Recommended)*;
  *No, the rule in CLAUDE.md is enough*. Recommend it when the repo uses PRs.

## After install
The rule applies from the next session. The workflow runs on the next PR.
Because it uses `pull_request_target`, it runs from the default branch's copy,
so it takes effect once merged.
