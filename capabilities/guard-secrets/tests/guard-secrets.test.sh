#!/bin/bash
# Tests for guard-secrets.sh. CI runs every capabilities/*/tests/*.sh.
# A hook nobody watches fails silently, so its behavior is pinned here.
set -u
hook="$(dirname "$0")/../files/.claude/hooks/guard-secrets.sh"
failures=0

run() { # expected-exit  command-string  [tool]
  local json
  printf -v json '{"session_id":"t","tool_name":"%s","tool_input":{"command":"%s","description":"cat .env"}}' "${3:-Bash}" "$2"
  bash "$hook" <<<"$json" 2>/dev/null
  local got=$?
  if [ "$got" != "$1" ]; then
    echo "FAIL (want $1, got $got): $2"
    failures=$((failures + 1))
  fi
}

# Blocked: names a secret file.
run 2 'cat .env'
run 2 'cat apps/api/.env.local'
run 2 'grep API_KEY api.env'
run 2 'head -5 ./config/.env.production'
run 2 'cat certs/server.key'
run 2 'openssl x509 -in tls.pem -text'
run 2 'cat ~/.ssh/id_ed25519'
run 2 'git show HEAD:.env'
run 2 'cat .env | grep TOKEN'
run 2 'sort \".env\"'
run 2 'source .env'
run 2 'base64 x.pem'
run 2 'cat \"apps/api/.env\"'
run 2 'cat secrets/vault.env, foo'
# Names .env without reading it, but can't be told apart; the message points at Edit.
run 2 'echo .env >> .gitignore'
# Case-insensitive file systems: these read the same files.
run 2 'cat .ENV'
run 2 'cat certs/Server.PEM'
# The PowerShell tool, with Windows paths (JSON-escaped backslashes).
run 2 'Get-Content .env' PowerShell
run 2 'type apps\\api\\.env.local' PowerShell
run 0 'Get-ChildItem -Force' PowerShell
# Passed to a program as its env file: loaded, not printed.
run 0 'docker compose --env-file .env --env-file deploy.env up -d'
run 0 'docker compose --env-file=.env ps'
run 2 'docker compose --env-file .env config; cat .env'
# Credentials files, brace expansion, and a token after an escaped newline.
run 2 'cat ~/.aws/credentials'
run 2 'cat ~/.netrc'
run 2 'cat infra/prod.tfvars'
run 2 'cat {.env,README}'
run 2 'ls\nid_rsa'
run 0 'cat docs/credentials-setup.md'

# A very long token must not stall the hook: a timeout lets the command run.
long="$(printf 'a%.0s' $(seq 1 120000))"
start=$SECONDS
run 2 "cat <<EOF > x.key\\n${long}\\nEOF"
if [ $((SECONDS - start)) -gt 5 ]; then echo "FAIL: 120k-character token took $((SECONDS - start))s"; failures=$((failures + 1)); fi
# Passed to a program as its env file: loaded, not printed.
run 0 'docker compose --env-file .env --env-file deploy.env up -d'
run 0 'docker compose --env-file=.env ps'
run 2 'docker compose --env-file .env config; cat .env'

# Allowed: templates, look-alikes, and commands that don't name one.
run 0 'cat .env.example'
run 0 'cp .env.example .env.sample'
run 2 'cat .envrc'
run 0 'cat .envrc.md'
run 0 'ls -la'
run 0 'git status'
run 0 'grep -r environment src/'
run 0 'cat src/keys.ts'
run 0 'dotnet build src/App.sln'
run 0 'npm test'
run 0 'cat id_rsa.pub.txt.md'
run 0 'cat ~/.ssh/id_ed25519.pub'
run 0 'grep -rn process.env src'
run 0 'grep -rn process.env.API_URL src'
run 0 'grep import.meta.env.VITE_X src'
run 0 'jq .key data.json'
run 0 'git log --oneline -5'
run 0 'FOO=bar npm test'
# A path with an escaped backslash must not swallow the rest of the payload.
run 0 'dir C:\\work'

# Not a Bash payload at all: no command field.
if printf '{"tool_name":"Read","tool_input":{"file_path":"x"}}' | bash "$hook"; then :; else
  echo "FAIL: payload without a command should pass"; failures=$((failures + 1))
fi

if [ "$failures" -gt 0 ]; then echo "$failures failure(s)"; exit 1; fi
echo "guard-secrets: all cases pass"
