# Changelog

Written for the agent updating seeded repos (SEEDING.md § Updating).

## Unreleased

- **permissions-baseline:** deny patterns are now root-relative (`/**/.env`), so they hold when a session starts in a subfolder. When updating, replace the `./**/` forms.
- **SEEDING.md:** the lock records each capability's `adaptations`, and updates re-apply them, so seed-time adaptations aren't silently overwritten. When updating a repo whose lock has no `adaptations`, reconstruct them from the diff between upstream and the target before overwriting.
- **permissions-baseline:** `deny` now covers `.env` and `.env.*` at any depth (`./**/.env`), not just the repo root, so per-app env files in monorepos are covered. More force forms ask: `git branch -C`, `--move --force`, `--copy --force`, `git switch -f`, `--force`, `--discard-changes`. The README now groups them by what they risk (orphaned commits vs. discarded work).
- **permissions-baseline:** common forms that can lose unpushed commits now ask (`git branch -D`/`-f`/`--force`/`-M`/`--delete --force`, `git checkout -B`/`-f`/`--force`, `git switch -C`/`--force-create`), as do `git stash drop` and `clear`. Prefix rules can't catch every flag spelling; the README says so.
- **permissions-baseline (node):** removed the blanket `npm run:*`. It let any script, including ones that start Docker or deploy, skip the prompts its commands get. When updating, add a per-script entry (`Bash(pnpm run typecheck:*)`) for each script the target's checks use. `validate.mjs` now rejects blanket runners in shipped packs.
- **permissions-baseline:** the README no longer claims the `.env*` deny keeps secrets out of context. It binds the file tools, not the shell; sandboxed Bash is the way to enforce it there. The `.env.example` note now says deny beats allow, so re-open it by narrowing the deny.
- **session-start-node:** the hook command path is quoted (repos under paths with spaces), and re-runs no longer append duplicate lines to `CLAUDE_ENV_FILE`. Install notes give the lockfile-strict install for pnpm, yarn and bun.
- **prompts-workflow, claude-md-house-style:** `{{CHECK_COMMAND}}` is defined once in SEEDING.md § Placeholders: one aggregate command, proposing a `check` script if there is none. `/ship-check` names CI gating steps it didn't run.
- **SEEDING.md:** flag scripts whose names collide with package-manager commands (`pnpm up`); keep existing files' line endings; Verify checks for blanket script runners and line-ending churn.
- Initial catalog: 13 capabilities (5 rosters + /panel, modern-web-guidance and chrome-extensions vendored at a972868, workflow prompts, permission baseline, session-start-node, CLAUDE.md house style, design record).
