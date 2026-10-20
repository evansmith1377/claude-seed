#!/bin/bash
# SessionStart hook: put a Claude Code on the web session on the Node major
# .nvmrc names, and install dependencies.
#
# The web image's Node is not necessarily this project's, and nvm (at
# /opt/nvm) starts with no versions installed. Without this, the session
# develops on the wrong runtime with no node_modules. Seeded from claude-seed
# (session-start-node). A no-op on a developer's own machine.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}"

export NVM_DIR="${NVM_DIR:-/opt/nvm}"
# Sourcing nvm.sh runs an implicit `nvm use`, which returns 3 on a cold
# container (nothing installed yet), and it reads unset variables. Under
# `set -eu` that killed this hook silently, and SessionStart failures don't
# block the session. Relax both for the source only; the assertion below
# decides whether setup worked.
set +eu
# shellcheck source=/dev/null
. "$NVM_DIR/nvm.sh"
set -eu

# Pass the version explicitly: no-argument `nvm install` fails to resolve a
# bare major on a cold cache (nvm 0.39.7, exit 3, no message). Both calls are
# no-ops once installed, so re-runs on resume, clear and compact cost nothing.
node_version="$(tr -d '[:space:]' < .nvmrc)"
nvm install "$node_version"
nvm use "$node_version"

# Assert rather than trust exit codes. Compare majors, not raw text: an
# earlier string compare failed correct runtimes whenever .nvmrc pinned a
# patch (`24.19.0`). Aliases (`lts/*`, `node`) have no major to check.
active="$(node -p 'process.versions.node' 2>/dev/null || echo none)"
wanted="${node_version#v}"
wanted="${wanted%%.*}"

case "$wanted" in
  '' | *[!0-9]*)
    if [ "$active" = none ]; then
      echo "session-start: .nvmrc asks for '$node_version' and no node resolved." >&2
      exit 1
    fi
    ;;
  *)
    if [ "${active%%.*}" != "$wanted" ]; then
      echo "session-start: expected Node $wanted, got $active." >&2
      echo "session-start: the session is on a runtime package.json does not support." >&2
      exit 1
    fi
    ;;
esac

node_bin="$(dirname "$(nvm which current)")"
path_line="export PATH=$node_bin:\$PATH"
# Re-runs (resume, clear, compact) must not stack duplicate PATH entries.
if [ -n "${CLAUDE_ENV_FILE:-}" ] && ! grep -qsxF "$path_line" "$CLAUDE_ENV_FILE"; then
  printf '%s\n' "export NVM_DIR=$NVM_DIR" "$path_line" >> "$CLAUDE_ENV_FILE"
fi
export PATH="$node_bin:$PATH"

# Skip the install when every package.json (workspaces included), the lockfile
# and the runtime are unchanged since the last install that succeeded. The
# stamp lives in node_modules, so a fresh clone always installs.
inputs_hash() {
  git ls-files -co --exclude-standard -z -- package.json '*/package.json' \
    package-lock.json pnpm-lock.yaml pnpm-workspace.yaml yarn.lock bun.lock bun.lockb \
    | xargs -0 cat | sha256sum
}
stamp=node_modules/.session-start-stamp
if [ -f "$stamp" ] && [ "$(<"$stamp")" = "node-$active $(inputs_hash)" ]; then
  echo "Node $active; dependencies already match the lockfile."
  exit 0
fi

# install, not ci: the image is cached after this hook, and ci would delete
# the populated node_modules first. Consider `ignore-scripts=true` in .npmrc so
# dependency install scripts don't run unreviewed. One retry absorbs a
# transient registry failure; a second failure is real and stops the hook.
npm install || { echo "session-start: install failed; retrying once." >&2; sleep 3; npm install; }
# Hash after the install: npm may have created or rewritten the lockfile.
printf '%s' "node-$active $(inputs_hash)" > "$stamp"

echo "Node $active, npm $(npm --version), dependencies installed."
