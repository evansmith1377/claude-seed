#!/bin/bash
# SessionStart hook: put a Claude Code on the web session on the Node major
# .nvmrc names, and install dependencies.
#
# The base image for Claude Code on the web ships whatever Node versions it
# ships, which is not necessarily the one this project supports. Without this,
# the session develops on the wrong runtime, `npm install` may warn EBADENGINE,
# and nothing locally exercises the line CI actually gates. nvm is preinstalled
# at /opt/nvm with no versions of its own, so we install the one .nvmrc names.
#
# Seeded from claude-seed (session-start-node). On a developer's own machine
# this is a no-op: they already have a Node they chose.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}"

export NVM_DIR="${NVM_DIR:-/opt/nvm}"
# Two things have to be relaxed to source nvm.sh, and both matter:
#
#   set -u  — nvm.sh reads a few of its own optional variables unguarded.
#   set -e  — sourcing nvm.sh runs an implicit `nvm use`, which resolves the
#             .nvmrc version against what is installed. On a cold container
#             nothing is installed, so it resolves to N/A and *returns 3* —
#             and under `set -e` that killed this hook on line 25, before the
#             `nvm install` below ever ran. The session then carried on
#             (SessionStart failures are non-blocking) on the image's Node 22
#             with no node_modules: precisely what this hook exists to prevent,
#             failing silently because nobody reads a hook that exits 0 on the
#             happy path. That non-zero return is nvm reporting "no version
#             selected yet", which is the expected state here, so it is
#             tolerated rather than treated as fatal. The runtime assertion
#             after `nvm use` is what actually decides whether this worked.
set +u
set +e
# shellcheck source=/dev/null
. "$NVM_DIR/nvm.sh"
set -e
set -u

# The version is read from .nvmrc and passed explicitly rather than letting
# `nvm install` pick the file up itself: on nvm 0.39.7 the no-argument form
# fails to resolve a bare major against the remote when that version is not yet
# installed, exiting 3 with no message — which is exactly the cold-cache state
# a fresh container is in. `nvm install <version>` has no such problem, and
# both calls are no-ops once the version is present, so re-running the hook
# (resume, clear, compact) costs nothing.
node_version="$(tr -d '[:space:]' < .nvmrc)"
nvm install "$node_version"
nvm use "$node_version"

# Assert rather than assume. Everything above is best-effort against a tool
# that signals "nothing selected" with a non-zero return, so the only reliable
# statement about the runtime is the one made by asking the runtime. Without
# this, a future breakage in the lines above degrades back to a silent wrong
# Node instead of a loud failure.
#
# Compare majors, not strings. .nvmrc names a version in any of several forms —
# `24`, `v24`, `24.19.0`, and the aliases `lts/*` and `node` are all valid — and
# an earlier version of this check compared the file's raw text against the
# running major. That passed only because this file happens to say `24`: pinning
# a patch release would have failed a session whose runtime was exactly right,
# reporting it as unsupported. Trading a silent wrong answer for a loud wrong
# one is not the fix this hook was written to make.
active="$(node -p 'process.versions.node' 2>/dev/null || echo none)"
wanted="${node_version#v}"
wanted="${wanted%%.*}"

case "$wanted" in
  '' | *[!0-9]*)
    # An alias (`lts/*`, `node`): there is no major here to check against, so
    # the strongest true statement is that some runtime resolved at all.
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
if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
  {
    echo "export NVM_DIR=$NVM_DIR"
    echo "export PATH=$node_bin:\$PATH"
  } >> "$CLAUDE_ENV_FILE"
fi
export PATH="$node_bin:$PATH"

# install, not ci: the container image is cached after this hook completes, and
# install reuses an already-populated node_modules instead of deleting it first.
# Consider `ignore-scripts=true` in the repo's .npmrc so dependency install
# scripts don't run unreviewed.
npm install

echo "Node $(node --version), npm $(npm --version), dependencies installed."
