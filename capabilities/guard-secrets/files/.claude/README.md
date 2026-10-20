<!-- seed:guard-secrets -->
## `hooks/guard-secrets.sh`

A PreToolUse hook on Bash. It refuses any shell command that names a secret
file (`.env`, `*.env`, `.env.*`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, SSH
private keys), and tells Claude to ask the user to run it with `! <command>`
instead. Templates (`.env.example`, `.sample`, `.template`, `.dist`,
`.defaults`) pass.

It exists because the `Read(...)` denies in `settings.json` bind Claude's file
tools, not the shell, so `cat .env` would otherwise print secrets into the
conversation. It catches the accidental path, not a determined one. Globs
(`cat .en*`), copy-then-read, a script that opens the file, and commands that
print secrets without naming a file (`env`, `printenv`, `docker compose
config`, `dotnet user-secrets list`) all get past it. Where secrets must be
unreadable, use sandboxed Bash with `sandbox.filesystem.denyRead` (macOS,
Linux and WSL2; not native Windows).

It can't tell naming from reading, so `echo .env >> .gitignore` is refused
too. Edit `.gitignore` with the Edit tool instead.

Repo-specific secret files go in the `extra=( )` list at the top of the hook,
one extended regex per line. Its cases are tested in claude-seed, and a change
to the matching should be tested the same way.
<!-- /seed:guard-secrets -->
