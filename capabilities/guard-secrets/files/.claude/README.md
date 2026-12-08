<!-- seed:guard-secrets -->
## `hooks/guard-secrets.sh`

A PreToolUse hook on the Bash and PowerShell tools. It refuses any shell
command that names a secret file (`.env`, `*.env`, `.env.*`, `.envrc`,
`*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.tfvars`, SSH private keys, `.netrc`,
`.git-credentials`, `.aws/credentials`, `.dev.vars`), and tells Claude to ask
the user to run it with `! <command>` instead. Templates (`.env.example`, `.sample`, `.template`, `.dist`,
`.defaults`) pass.

It exists because the `Read(...)` denies in `settings.json` bind Claude's file
tools, not the shell, so `cat .env` would otherwise print secrets into the
conversation. It catches the accidental path, not a determined one. Plenty
gets past it: commands that print secrets without naming the file, which are
the commonest leak (`grep -rn API_KEY .`, `git log -p` or `git diff` over a
committed secret, `env`, `printenv`, `docker compose config`, `dotnet
user-secrets list`); globs (`cat .en*`); copy-then-read; and a script that
opens the file. Where secrets must be
unreadable, use sandboxed Bash with `sandbox.filesystem.denyRead` (macOS,
Linux and WSL2; not native Windows).

Naming a file isn't always reading it, and three common shapes pass:
redirection targets (`echo 'X=1' >> .env` writes and prints nothing),
`echo`/`printf` arguments (`echo .env >> .gitignore` prints the word), and
here-doc bodies read as text (a commit message or `cat > notes.md <<'EOF'`
that mentions `.env`). Only exact shapes count: `cat` or `tee` with no options
but `tee -a`, `git commit`/`tag`/`notes` with `-F -` or `--file=-`, and `gh`
with `--body-file -`, `--notes-file -` or `--input -`. A receiver that reads
the body as paths or opens files it names (`--stdin-paths`,
`--pathspec-from-file=-`, `patch`, `git apply`, `git am`) gets it scanned, as
does a `<<EOF` line ending in `|` or `&&`, and a separator in quotes, in `${ }`
or after a `#`, which can fake the receiver. A command or process
substitution (`echo $(cat .env)`, `echo >(cat .env)`), an input redirect
(`< .env`, `<> .env`), `echo` text piped on (`echo .env | xargs cat`), a body sent anywhere else (`bash <<EOF`, `source /dev/stdin <<EOF`)
or piped on to anything else (`cat <<EOF | sh`), a body with an unquoted
delimiter that holds `$(` or a backtick (bash runs it), and an `echo` at the
start of a new line (it may be PHP's or Ruby's) are still scanned, because they
can read. Quote the delimiter (`<<'EOF'`) for text that mentions one.

Repo-specific secret files go in the `deny=( )` list at the top of the hook,
and false positives in `allow=( )`, one extended regex per line.
<!-- /seed:guard-secrets -->
