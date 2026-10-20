# GitHub repo hygiene

## Purpose
The GitHub plumbing every repo ends up hand-writing, done once and carefully:
an artifact purge that can't delete the artifact a release is about to use,
Dependabot that keeps SHA pins from rotting, a PR template that asks how the
change was verified, and the workflow rules (SHA pins, least-privilege tokens,
dispatch-based releases) that an agent editing CI should follow.

## What gets installed
- `.github/workflows/artifact-ttl-purge.yml`: twice-monthly purge of artifacts older than 7 days, via `evansmith1377/artifact-ttl-purge`, SHA-pinned, with `actions: write` on its one job only. Member `artifact-purge`.
- `.github/dependabot.yml`: monthly, grouped updates for GitHub Actions, plus one entry per package ecosystem the survey finds. Member `dependabot`.
- `.github/pull_request_template.md`: what, why, how it was verified, what to push back on. Uses `{{CHECK_COMMAND}}`. Member `pr-template`.
- `CLAUDE.md` (or `AGENTS.md`): inserted section of workflow rules. Member `workflow-conventions`.

Members: `artifact-purge`, `dependabot`, `pr-template`, `workflow-conventions`.

## Install notes
- **Existing purge workflows** are the equivalent to replace: anything using
  `kolpav/purge-artifacts-action` or `artifact-ttl-purge`, often named
  `nightly-cleanup.yml`. `expire-in: 0days` is the bug this member exists to
  fix.
- **Dependabot ecosystems.** Add one `updates:` entry per ecosystem found:
  `npm` (also covers pnpm and yarn), `nuget` (directory of the `.sln`),
  `pip`/`uv`, `docker` for Dockerfiles. Group dev-dependency minor and patch
  updates together. For anything whose major version is a deliberate decision
  (a native module, a framework), add an `ignore` for semver-major with a
  comment saying why.
- **PR template.** An existing `pull_request_template.md` or
  `PULL_REQUEST_TEMPLATE.md` is the equivalent; default to skip. Add a checklist line for
  each invariant the target's CLAUDE.md lists as hard, such as "API key never
  reaches the client", since the template doubles as a self-audit.
  `{{CHECK_COMMAND}}`: see SEEDING.md § Placeholders.
- **workflow-conventions.** Drop the runner-pinning bullet if nothing the repo
  ships is built in CI, the release bullet if there is no release workflow,
  and "Dependabot keeps the pins current" if `dependabot` isn't installed. If
  the target's CLAUDE.md states a conflicting rule, keep theirs and drop ours.
  Installing these rules doesn't re-pin existing workflows; that's a separate
  change for the user to ask for.

## Interview
None.

## After install
Dependabot starts on its next schedule after the file reaches the default
branch. The purge runs on the 1st and 15th, or on demand from the Actions tab.
