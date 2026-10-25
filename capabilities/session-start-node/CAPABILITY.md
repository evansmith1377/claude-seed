# SessionStart hook (Node, web sessions)

## Purpose
In Claude Code on the web, puts the session on the Node major `.nvmrc` names
and installs dependencies, so the agent develops on the runtime CI gates on.
It's a no-op on a developer's machine, where `CLAUDE_CODE_REMOTE` is unset.

Hardened by experience. An earlier version aborted silently halfway through
for its whole life. Sourcing `nvm.sh` returns 3 on a cold container, `set -e`
killed the script, and SessionStart failures don't block the session. So the
hook now **asserts its own result** instead of trusting exit codes, and the
comments explain each trap. Keep them.

## What gets installed
- `.claude/hooks/session-start.sh`: must be executable.
- `.claude/settings.json`: merged. Registers the hook under `SessionStart`.

## Install notes
- **Requires `.nvmrc`.** If the target lacks one, offer to create it from
  `package.json` `engines.node` (a bare major, such as `24`, is best). Without
  it, don't install the hook.
- If the target uses `pnpm`, `yarn`, or `bun`, change both `npm install`
  calls, their comment and the version echo to that tool. Keep the stamp
  lines, which work with any lockfile. For pnpm and yarn, run
  `corepack enable` **above the stamp check**, since the fast path exits
  before the install. Use the lockfile-strict form CI would use
  (`pnpm install --frozen-lockfile`; `yarn install --immutable` for Yarn 2+,
  `--frozen-lockfile` for Yarn 1; `bun install --frozen-lockfile`). A stale
  lockfile then fails the hook loudly, as it would fail CI, rather than
  installing something CI won't. pnpm 10 and later skip dependency install scripts by
  default, so drop the `.npmrc` advice for them; keep it for older pnpm.
- **Existing equivalent:** a SessionStart hook that already sets up Node
  (nvm, `npm install`). Offer replace, merge or skip. A SessionStart hook
  doing something else is not one; ours is added beside it.

## Interview
None.

## After install
It takes effect in the next web session. To exercise it locally, run
`CLAUDE_CODE_REMOTE=true CLAUDE_PROJECT_DIR=$PWD .claude/hooks/session-start.sh`
on a machine with nvm at `$NVM_DIR`.
