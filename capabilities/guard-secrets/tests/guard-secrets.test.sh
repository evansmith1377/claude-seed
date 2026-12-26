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
    echo "FAIL (want $1, got $got): ${2:0:160}"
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
# Literal echo/printf text and redirection targets name a file without printing it.
run 0 'echo .env >> .gitignore'
run 0 'printf %s .env.local >> .gitignore'
run 0 'echo API_URL=https://x >> .env'
run 0 'printf x > certs/new.key'
run 0 'some-tool 2> logs.env'
# ...unless something in the command reads it.
run 2 'echo $(cat .env)'
run 2 'echo `cat .env` > out.txt'
run 2 'grep KEY < .env'
run 2 'echo x >> .env; cat .env'
run 2 'cat .env > copy.txt'
# Here-doc bodies are text (a script, a commit message), not a read.
run 0 'git commit -F - <<EOF\nnever commit .env or id_rsa\nEOF'
run 0 'cat > notes.md <<EOF\nput the token in .env\nEOF'
run 0 'git commit -F - <<EOF\nwhy: .env.example\nEOF\ngit push'
run 0 'git commit -F - <<-END\nnot .env\nEND\ngit log -1'
# ...but what runs after the body, or a body fed to a shell, still counts.
run 2 'cat <<EOF\nhello\nEOF\ncat .env'
run 2 'bash <<EOF\ncat .env\nEOF'
run 2 'sh -s <<EOF\ncat .env\nEOF'
run 2 'python3 - <<PY\nprint(open(\"settings/.env\").read())\nPY'
run 2 'cd x && bash <<EOF\ncat .env\nEOF'
# Regressions: each of these got past the hook once.
run 2 'echo hi\ncat .env'
run 2 'printf ok\r\ncat .env'
run 2 'echo >(cat .env)'
run 2 'echo <(cat .env)'
# A piped literal reaches a program, and <> opens its target for reading.
run 2 'echo .env | xargs cat'
run 2 'printf %s .env | xargs cat'
run 2 'cat <> .env'
run 2 'cat 0<>.env'
run 0 'echo .env >> .gitignore || true'
run 2 'cat <<EOF | bash\ncat .env\nEOF'
run 2 'cat <<EOF > >(sh)\ncat .env\nEOF'
run 2 'source /dev/stdin <<EOF\ncat .env\nEOF'
run 2 '. /dev/stdin <<EOF\ncat .env\nEOF'
run 2 'awk -f - <<EOF\nBEGIN { while ((getline l < \".env\") > 0) print l }\nEOF'
run 2 'timeout 5 bash <<EOF\ncat .env\nEOF'
run 2 'docker run -i alpine sh <<EOF\ncat .env\nEOF'
run 2 'php <<'"'"'PHP'"'"'\n<?php\necho file_get_contents(\".env\");\nPHP'
run 2 'php -r '"'"'\necho file_get_contents(\".env\");\n'"'"''
run 2 'ruby -e '"'"'\nprintf File.read(\".env\")\n'"'"''
run 2 'perl <<'"'"'PL'"'"'\nprintf \"%%s\", qx(cat .env);\nPL'
run 2 'cat \\\necho .env'
run 2 'cat \recho .env'
run 2 'cat <<EOF \\\n| sh\ncat .env\nEOF'
run 2 'tee >(bash) <<EOF\ncat .env\nEOF'
run 2 'cat > >(sh) <<EOF\ncat .env\nEOF'
run 2 'cat <<EOF | git commit -F - | sh\nignore .env\nEOF'
run 2 'cat \\\\\necho .env'
run 2 'git -c alias.x=!sh x <<EOF\ncat .env\nEOF'
run 2 'git x <<EOF\ncat .env\nEOF'
run 2 'gh myalias <<EOF\ncat .env\nEOF'
run 2 'X=$(id) cat <<EOF | sh\ncat .env\nEOF'
run 2 'echo a \\\\\ncat .env'
run 2 'x=$( cat <<EOF\ncat .env\nEOF\n); eval \"$x\"'
run 2 'cat <<EOF | git -c alias.x=!sh x\ncat .env\nEOF'
run 2 'eval \"$(:; cat <<EOF\ncat .env\nEOF\n)\"'
run 2 'eval \"$(: '"'"')'"'"'; cat <<EOF\ncat .env\nEOF\n)\"'
run 2 'eval \"`:; cat <<EOF\ncat .env\nEOF\n`\"'
run 2 'eval \"`cat <<EOF\ncat .env\nEOF\n`\"'
# The common commit and PR shapes still pass.
run 0 'git commit -m \"`cat <<EOF\nignore .env\nEOF\n`\"'
run 0 'cd repo\ngit commit -F - <<EOF\nignore .env\nEOF'
run 0 'git add .gitignore\ngit commit -m \"$(cat <<'"'"'EOF'"'"'\nignore .env\nEOF\n)\"'
run 0 'mkdir -p docs\ncat > docs/notes.md <<EOF\nput it in .env\nEOF'
run 0 'cd repo && git add -A\ngh pr create --title x --body-file - <<EOF\nadds .env.local\nEOF'
# A closed $( ) or backtick earlier in the command doesn't stop the body from being text.
run 0 'x=$(date); cat > notes.md <<EOF\nthe .env file\nEOF'
run 0 'cd \"$(git rev-parse --show-toplevel)\" && git commit -F - <<EOF\nignore .env\nEOF'
run 0 'BR=$(git branch --show-current)\ngh pr create --head \"$BR\" --body-file - <<EOF\nadds .env.local\nEOF'
run 0 'git commit -m \"$(cat <<'"'"'EOF'"'"'\nfix\nEOF\n)\" && gh pr create --body-file - <<EOF\nignores .env\nEOF'
run 0 'git -C repo commit -F - <<EOF\nignore .env\nEOF'
run 0 'git -c user.email=a@b commit -F - <<EOF\nignore .env\nEOF'
run 0 'git tag -a v1 -F - <<EOF\nrotate .env\nEOF'
run 0 'git commit -F - <<'"'"'EOF'"'"'\n$(cat .env) is only text here\nEOF'
# An unquoted delimiter runs $( ) and backticks in the body, even for a text receiver.
run 2 'git commit -F - <<EOF\n$(cat .env)\nEOF'
run 2 'git commit -m \"$(cat <<EOF\n$(cat .env)\nEOF\n)\"'
run 2 'cat > notes.md <<EOF\n`cat .env`\nEOF'
# Process substitution is a substitution too.
run 2 'bash <(:; cat <<EOF\ncat .env\nEOF\n)'
run 2 'source <(true; cat <<EOF\ncat .env\nEOF\n)'
run 2 'tee >(sh; :) <<EOF\ncat .env\nEOF'
run 2 'x=$(case a in a) cat <<EOF\ncat .env\nEOF\n;; esac); eval $x'
# Fake closes: a quoted ), a ) in ${ } or a comment, a backtick in a comment.
run 2 'eval \"$(: \")\"; cat <<EOF\ncat .env\nEOF\n)\"'
run 2 'eval \"$(: <<<\")\"; cat <<EOF\ncat .env\nEOF\n)\"'
run 2 'source <(: \")\"; cat <<EOF\ncat .env\nEOF\n)'
run 2 'eval \"$(: ${x%)}; cat <<EOF\ncat .env\nEOF\n)\"'
run 2 'eval \"$(: # )\ncat <<EOF\ncat .env\nEOF\n)\"'
run 2 'eval \"$(true #)\ncat <<EOF\ncat .env\nEOF\n)\"'
run 2 'echo hi # `\neval \"`:; cat <<EOF\ncat .env\nEOF\n`\"'
# The delimiter is the whole word, so the commands after the body are scanned.
run 2 'cat <<END-NOTES\nhi\nEND-NOTES\ncat .env'
run 2 'cat <<EOF.\nhi\nEOF.\ncat .env'
run 2 'cat <<E'"'"'O'"'"'F\nhi\nEOF\ncat .env'
run 0 'git commit -F - <<'"'"'END-MSG'"'"'\nignore .env\nEND-MSG'
# A delimiter this can't quote-remove, or no terminator at all, keeps the body.
run 2 'cat <<$'"'"'EOF'"'"'\nhi\nEOF\ncat .env'
run 2 'cat <<$\"EOF\"\nhi\nEOF\ncat .env'
run 2 'git commit -F - <<$'"'"'EOF'"'"'\nmsg\nEOF\ncat .env'
run 2 'cat <<E$'"'"'O'"'"'F\nhi\nEOF\ncat .env'
run 2 'cat <<EO\\F\nhi\nEOF\ncat .env'
run 2 'git commit -F - <<E\\OF\nmsg\nEOF\ncat .env'
run 2 'cat <<EOF\nhi\nEOF2\ncat .env'
run 2 'git -C \"$d\" commit -F - <<EOF\n.env\nEOF'
# A quote inside a substitution could fake its close, so it isn't treated as closed.
run 2 'eval \"$(echo '"'"')'"'"'; cat <<EOF\ncat .env\nEOF\n)\"'
run 2 'eval \"$(echo a)$(cat <<EOF\ncat .env\nEOF\n)\"'
# The parser blanks backslashes, so an escaped backtick must not pair with a real one.
run 2 'echo \\` ; eval `:; cat <<EOF\ncat .env\nEOF\n`'
run 0 'GIT_EDITOR=true git commit -F - <<EOF\nignore .env\nEOF'
run 0 'cat <<'"'"'EOF'"'"' | git commit -F -\nignore .env\nEOF'
run 0 'cat > notes.md <<EOF || exit 1\nput it in .env\nEOF'
run 0 'git commit -m \"$(cat <<'"'"'EOF'"'"'\nignore .env and id_rsa\nEOF\n)\"'
run 0 'gh pr create --title x --body-file - <<EOF\nadds .env.local to .gitignore\nEOF'
run 0 'tee notes.md <<EOF\nthe key lives in certs/server.key\nEOF'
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
timed() { # expected-exit  label  command-string: each case gets the 5-second budget on its own
  local start=$SECONDS
  run "$1" "$3"
  if [ $((SECONDS - start)) -gt 5 ]; then echo "FAIL: $2 took $((SECONDS - start))s"; failures=$((failures + 1)); fi
}
timed 2 '120k-character token' "cat x.key \\n${long}"
timed 0 '120k-character here-doc body' "cat > notes.md <<EOF\\n${long} .env\\nEOF"
# Unterminated: the body runs to the end, so the trailing line is text, not a command.
timed 2 '120k-character unterminated here-doc (fails closed)' "cat > notes.md <<EOF\\n${long}\\ncat .env"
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

# Round 7: a backslash in the delimiter, commands on the `<<EOF` line, and an
# open substitution whose output becomes a file name, all used to hide a read.
run 2 'cat <<E\\\\OF\nhi\nEOF\ncat .env\nE'
run 2 "cat <<'EOF'; cat .env\nhi\nEOF"
run 2 "git commit -F - <<'EOF' && cat .env\nmsg\nEOF"
run 2 "cat \$(cat <<'EOF'\n.env\nEOF\n)"
run 2 "git commit -F \\\"\$(cat <<'EOF'\n.env\nEOF\n)\\\""
run 2 "tee x < \$(cat <<'EOF'\n.env\nEOF\n)"
run 2 "git commit -t \\\"\$(cat <<'EOF'\n.env\nEOF\n)\\\""
run 2 "git commit --template=\\\"\$(cat <<'EOF'\n.env\nEOF\n)\\\""
run 2 "gh pr create -m \\\"\$(cat <<'EOF'\n.env\nEOF\n)\\\""
# ...while a message built from a here-doc still passes.
run 0 "git commit -m \\\"\$(cat <<'EOF'\nfix: read .env docs\nEOF\n)\\\""
run 0 "gh pr create --title x --body \\\"\$(cat <<'EOF'\nmentions .env\nEOF\n)\\\""
run 0 "gh pr create --title x --body=\\\"\$(cat <<'EOF'\nmentions .env\nEOF\n)\\\""

# Round 8: receivers that read the body as paths, a pipeline continued after
# the terminator, and a quoted or hidden separator faking the receiver.
run 2 'git hash-object --stdin-paths <<EOF\n.env\nEOF'
run 2 'git commit --pathspec-from-file=- -m x <<EOF\n.env\nEOF'
run 2 'git commit -F - --pathspec-from-file=- <<EOF\n.env\nEOF'
run 2 'cat <<EOF | git commit --pathspec-from-file=- -m x\n.env\nEOF'
run 2 'git notes copy --stdin <<EOF\n.env\nEOF'
run 2 'patch -o - <<EOF\n--- .env\n+++ .env\nEOF'
run 2 'patch -p1 <<EOF\n--- a/.gitignore\n+++ b/.gitignore\n+.env\nEOF'
run 2 'git apply --stat <<EOF\n.env\nEOF'
run 2 'git am <<EOF\n.env\nEOF'
run 2 'cat -A <<EOF\n.env\nEOF'
run 2 'cat <<EOF &&\ncat .env\nEOF\nsh'
run 2 "cat <<EOF | cat $(printf 'x%.0s ' $(seq 1 300))|\ncat .env\nEOF\nsh"
run 2 "cat <<EOF | cat $(printf 'x%.0s ' $(seq 1 300))| sh\ncat .env\nEOF"
run 2 "bash 'x; cat ' <<EOF\ncat .env\nEOF"
run 2 'bash \"x; cat \" <<EOF\ncat .env\nEOF'
run 2 "cat <<EOF | tee ';' | sh\ncat .env\nEOF"
run 2 'bash ${x:-; cat } <<EOF\ncat .env\nEOF'
run 2 "bash \${x:-'}'; cat } <<EOF\ncat .env\nEOF"
run 2 'echo # ; cat <<EOF\ncat .env\nEOF'
run 2 '(bash; cat ) <<EOF\ncat .env\nEOF'
run 2 'bash -c \"x; git commit -m $(cat <<EOF\nfoo\ncat .env\nEOF\n)\"'
# ...while the safe shapes of each receiver still pass.
run 0 'tee -a notes.md <<EOF\nthe .env file\nEOF'
run 0 'git commit -a -s --file=- <<EOF\nthe .env file\nEOF'
run 0 'git notes add -F - <<EOF\nthe .env file\nEOF'
run 0 'gh issue create --title x -F - <<EOF\nthe .env file\nEOF'
run 0 'gh release create v1 --notes-file - <<EOF\nthe .env file\nEOF'
run 0 'gh api repos/o/r/issues --input - <<EOF\n{\"body\":\"the .env file\"}\nEOF'
run 0 'cat > \"docs/notes.md\" <<EOF\nthe .env file\nEOF'

# A comment inside an open substitution hides the here-doc, so its body runs.
run 2 'git commit -m \"$(cat # <<'"'"'EOF'"'"'\ncat .env\nEOF\n)\"'
run 2 'gh pr create --body \"$(#<<EOF\ncat .env\nEOF\n)\"'
run 2 'git commit -m \"`# `\" -m \"$(cat <<'"'"'EOF'"'"'\ncat .env\nEOF\n)\"'
run 2 'git tag `#` -m \"$(cat <<'"'"'EOF'"'"'\ncat .env\nEOF\n)\"'
# A group or compound command around the here-doc can be piped on.
run 2 '(\ncat <<EOF\ncat .env\nEOF\n) | bash'
run 2 '{\ncat <<EOF\ncat .env\nEOF\n} | sh'
run 2 'if true; then :; cat <<EOF\ncat .env\nEOF\nfi | bash'
run 2 'while read x; do :; cat <<EOF\ncat .env\nEOF\ndone > >(bash)'
run 2 'f() {\ncat <<EOF\ncat .env\nEOF\n}\nf | bash'
# A later here-doc on the same line must not drop an earlier body.
run 2 'bash <<A; cat <<B >/dev/null\ncat .env\nA\nx\nB'
run 2 'cat <<A | bash; cat <<B >/dev/null\ncat .env\nA\nx\nB'
run 2 'bash <<$'"'"'A'"'"'; cat <<B\ncat .env\nA\nx\nB'
# ...or be read back through a substitution.
run 2 'f() {\ncat <<EOF\ncat .env\nEOF\n}\nbash <(f)'
run 2 'f() {\ncat <<EOF\ncat .env\nEOF\n}\neval \"$(f)\"'
run 2 'f() {\ncat <<EOF\ncat .env\nEOF\n}\neval \"`f`\"'
# A kept body's own text must not let a later step drop what follows it.
run 2 'bash <<A\ncat <<B\nA\ncat .env\nB'
# ...while a group or a pipe on its own still drops a text body.
run 0 '(cd docs && cat > notes.md <<EOF\nthe .env file\nEOF\n)'
run 0 'git commit -m \"$(cat <<'"'"'EOF'"'"'\nignore .env\nEOF\n)\" 2>&1 | tail -1'
run 0 'git commit -F - <<EOF\nignore .env\nEOF\ngit log --oneline | head -1'

# Not a Bash payload at all: no command field.
if printf '{"tool_name":"Read","tool_input":{"file_path":"x"}}' | bash "$hook"; then :; else
  echo "FAIL: payload without a command should pass"; failures=$((failures + 1))
fi

if [ "$failures" -gt 0 ]; then echo "$failures failure(s)"; exit 1; fi
echo "guard-secrets: all cases pass"
