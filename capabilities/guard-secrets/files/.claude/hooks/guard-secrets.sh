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

IFS= read -r -d '' input || true

# tool_input.command, without jq. Escaped quotes inside it don't end the match.
re='"command"[[:space:]]*:[[:space:]]*"(([^"\\]|\\.)*)"'
[[ $input =~ $re ]] || exit 0
command="${BASH_REMATCH[1]}"

# A secret is a whole path token whose last segment is .env / name.env /
# .env.<x>, a key or certificate bundle, or an SSH private key.
secret='^(.*/)?([^/]*\.env(\.[[:alnum:]_-]+)*|[^/]+\.(pem|key|p12|pfx)|id_(rsa|dsa|ecdsa|ed25519))$'
# Templates meant to be read and committed, and JavaScript's env objects.
allowed='\.env\.(example|sample|template|dist|defaults)$|^(process|import\.meta)\.env(\.[[:alnum:]_]+)*$'

# Repo-specific secret files: one extended regex per line, matched against
# each token. Added at seed time.
extra=(
)

# Split on shell punctuation and quotes; \" from the JSON becomes a separator.
set -f
tokens="${command//[\"\'\`;|&()<>=\\]/ }"
hits=""
for token in $tokens; do
  token="${token%%+([:,])}"
  if [[ $token =~ $secret && ! $token =~ $allowed ]]; then
    hits+=" $token"
    continue
  fi
  for pattern in "${extra[@]}"; do
    if [[ $token =~ $pattern ]]; then hits+=" $token"; break; fi
  done
done

if [ -n "$hits" ]; then
  echo "guard-secrets: blocked; this command names a secret file:${hits}." >&2
  echo "Its contents would land in the conversation. If the user really wants it run, ask them to run it themselves with '! <command>'. To edit .gitignore, use the Edit tool instead." >&2
  exit 2
fi
exit 0
