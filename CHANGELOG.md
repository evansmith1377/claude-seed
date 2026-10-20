# Changelog

Written for the agent updating seeded repos (SEEDING.md § Updating).

## Unreleased

- **permissions-baseline:** `cat`, `head`, `tail`, `grep` and `rg` are no longer in `allow`. The `.env*` deny binds Claude's file tools, not the shell, so these could print secrets unprompted. Read and search with the file tools instead. When updating, tell the user these now prompt.
- **permissions-baseline:** `git branch -D`, `git branch --delete --force`, `git checkout -B`, `git switch -C`, `git stash drop` and `git stash clear` now ask. They could lose unpushed work under the broad git `allow` entries.
- **permissions-baseline (node):** removed the blanket `npm run:*`. It let any script, including ones that start Docker or deploy, skip the prompts its commands get. Install notes now say to allow the target's check scripts by exact name. When updating, add exact entries for the scripts the target's checks use.
- **permissions-baseline:** install notes now say deny beats allow, so `.env.example` is re-opened by narrowing the deny, not by an `allow` entry.
- **session-start-node:** the hook command path is quoted (repos under paths with spaces); re-runs no longer append duplicate `PATH` lines to `CLAUDE_ENV_FILE`; comments condensed and a stale line reference removed. Install notes give the lockfile-strict install for pnpm, yarn and bun.
- **prompts-workflow:** `{{CHECK_COMMAND}}` should be one aggregate script (propose adding one) rather than a chain copied into several files. `/ship-check` names CI gating steps it didn't run.
- **SEEDING.md:** flag scripts whose names collide with package-manager commands (`pnpm up`), and keep existing files' line endings when merging.

- Initial catalog: 13 capabilities (5 rosters + /panel, modern-web-guidance and chrome-extensions vendored at a972868, workflow prompts, permission baseline, session-start-node, CLAUDE.md house style, design record).
