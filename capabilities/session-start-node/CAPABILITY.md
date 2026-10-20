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
- If the target uses `pnpm`, `yarn`, or `bun`, change the final `npm install`,
  its comment and the version echo to that tool, and run `corepack enable`
  first for pnpm and yarn. Use the lockfile-strict form CI would use
  (`pnpm install --frozen-lockfile`, `yarn install --immutable`,
  `bun install --frozen-lockfile`). Unlike `npm ci`, these don't delete an
  existing `node_modules`. pnpm 10 skips dependency install scripts by
  default, so drop the `.npmrc` advice for it.
- `chmod +x`, then `git update-index --add --chmod=+x .claude/hooks/session-start.sh`.
- If the target already has a SessionStart hook, don't replace it. Show both
  and ask whether to merge the Node setup into theirs.

## Interview
None.

## After install
It takes effect in the next web session. To exercise it locally, run
`CLAUDE_CODE_REMOTE=true CLAUDE_PROJECT_DIR=$PWD .claude/hooks/session-start.sh`
on a machine with nvm at `$NVM_DIR`.
