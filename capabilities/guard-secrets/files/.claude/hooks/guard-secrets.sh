#!/bin/bash
# PreToolUse hook (Bash): refuse shell commands that name a secret file.
#
# settings.json denies Read(.env*) and key files, but that binds Claude's file
# tools, not the shell: `cat .env` or `grep KEY api.env` still print secrets
# into the conversation. This closes the common, accidental path. It is not a
# security boundary (`cat .en*` gets past any name match); see .claude/README.md.
# Seeded from claude-seed (guard-secrets).
#
# Pure bash on purpose: it runs before every Bash call, and forking grep and
# sed each time is slow in Git Bash on Windows.
set -u
shopt -s extglob

# Secret files, matched against each whole path token. The last segment is
# .env / name.env / .env.<x>, a key or certificate bundle, or an SSH key.
# Repo-specific ones are appended at seed time, one extended regex per line.
deny=(
  '^(.*/)?([^/]*\.env(\.[[:alnum:]_-]+)*|[^/]+\.(pem|key|p12|pfx)|id_(rsa|dsa|ecdsa|ed25519))$'
)
# Tokens that match the above but are fine: templates meant to be committed,
# and the runtime's env object (process.env.X). Extend for the repo's runtime.
allow=(
  '\.env\.(example|sample|template|dist|defaults)$'
  '^(process|import\.meta)\.env(\.[[:alnum:]_]+)*$'
)

IFS= read -r -d '' input || true

# tool_input.command without jq, using parameter expansion only: a regex over
# the payload backtracks badly on heredoc-sized commands. Escaped backslashes
# and quotes are blanked first, so the first bare quote ends the command.
[[ $input == *'"command"'* ]] || exit 0
rest="${input//\\\\/ }"
rest="${rest//\\\"/ }"
rest="${rest#*\"command\"}"
rest="${rest#*\"}"
command="${rest%%\"*}"

# Most commands name nothing secret-shaped; skip the per-token loop for them.
# Only valid while deny holds just the built-in pattern. Plain globs, not an
# extglob alternation: that one takes seconds on a heredoc-sized command.
if [ "${#deny[@]}" -eq 1 ] && [[ $command != *.env* && $command != *.pem* && $command != *.key* \
  && $command != *.p12* && $command != *.pfx* && $command != *id_* ]]; then
  exit 0
fi

set -f
hits=""
for token in ${command//[\'\`;|&()<>=\\]/ }; do
  token="${token%%+([:,])}"
  for pattern in "${deny[@]}"; do
    [[ $token =~ $pattern ]] || continue
    for ok in "${allow[@]}"; do [[ $token =~ $ok ]] && continue 3; done
    hits+=" $token"
    break
  done
done

if [ -n "$hits" ]; then
  echo "guard-secrets: blocked; this command names a secret file:${hits}." >&2
  echo "Its contents would land in the conversation. If the user really wants it run, ask them to run it themselves with '! <command>'. To edit .gitignore, use the Edit tool instead." >&2
  exit 2
fi
exit 0
