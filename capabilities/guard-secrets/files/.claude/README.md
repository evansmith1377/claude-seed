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

It can't tell naming from reading, so `echo .env >> .gitignore` is refused
too. Edit `.gitignore` with the Edit tool instead.

Repo-specific secret files go in the `deny=( )` list at the top of the hook,
and false positives in `allow=( )`, one extended regex per line.
<!-- /seed:guard-secrets -->
