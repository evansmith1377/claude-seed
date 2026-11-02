<!-- seed:permissions-baseline -->
## `settings.json` permissions

This list is tuned for **mostly autonomous** work. Claude edits files without
asking (`defaultMode: acceptEdits`). Anything that stays on this machine and
can be undone runs without a prompt, too: inspecting, building, testing,
moving and deleting files, and all local git, history rewrites included. An
agent that stops for approval every few minutes isn't autonomous, and people
who get a prompt every few minutes start approving without reading.

### Where the line is

Commands **prompt** when their effect leaves the machine or can't be undone:

- **Publishing:** `git push`, `git tag`, `gh pr create`/`merge`,
  `gh release`, `gh workflow run`, package publishing. Other people see
  these, and some can't be taken back.
- **The network:** `curl`, `wget`, `ssh`, `scp`, `gh api`, and `git fetch`
  from a URL or with a refspec (any `:`). These can send repository contents
  anywhere.
- **Bulk deletes:** recursive or forced `rm` (`rm -r`, `rm -rf`, `rm -f`),
  `find -delete` and `git clean`, which can take a tree of untracked files
  (no reflog) in one go. A plain `rm` is allowed: it names each file it
  deletes, and it's the cleanup an agent does constantly.
- **Dependencies and containers:** adding a package runs its install scripts
  from the network, and `docker` effectively has root.

Local git that rewrites history (`git reset --hard`, `git rebase`,
`git branch -D`, `git switch -C`, `git stash drop`) is **allowed**. The
reflog keeps every commit those orphan for weeks, so `git reflog` undoes any
of them. Nothing leaves the machine until `git push`, which asks.

### Three rules that keep the line honest

- **A boundary is only as strong as its most general member.** `node -e`,
  `python -c`, `npx -y`, `pwsh -Command`, `Invoke-Expression`, `xargs`,
  `find -exec` and awk's `system()` can run anything, including `git push`
  or `curl`. They stay in `ask`, or every ask above becomes a suggestion.
  So does `git rebase --exec`/`-x`, and `--output` on any git command, which
  writes where it likes (a hook script included). `git fetch --upload-pack`
  runs a command. Git accepts any unambiguous prefix of a long option, so the
  rules match the shortest one (`--upl`, `--ex`). `Bash(...)` rules don't
  bind the PowerShell tool, which has its own `PowerShell(...)` rules.
- **Project scripts are allowed by name, not wholesale.** `npm test` or
  `dotnet build` run reviewed code from this repository. A blanket
  `npm run:*` or `dotnet run:*` would also run a script that deploys, or a
  file written a moment ago, so each script is allowed by name after reading
  what it runs.
- **Secrets are denied, not just unlisted.** `.env`, `.env.*`, `*.env`, key
  and certificate files (`.pem`, `.key`, `.p12`, `.pfx`) and SSH private keys
  (`id_rsa` and friends), at any depth, are in `deny`. That stops Claude's
  file tools (Read, Grep, Glob) from loading them by accident. It does **not**
  bind the shell: `cat` or `git show` can still print them. claude-seed's
  `guard-secrets` hook, where installed, refuses shell commands that name a
  secret file. Where secrets must be unreadable, turn on sandboxed Bash
  (macOS, Linux and WSL2, not native Windows), which merges these denies
  into its filesystem rules.

Rules match text, so they are a guard against mistakes, not against a
determined attacker. A combined flag (`rm -vr`, `git rebase -ix`) or a quote
inside an option in Bash (`--ex''ec`) gets past an ask. The PowerShell tool
parses the command first, and `--%`, splatting (`git @args`) or a `$env:`
assignment make it prompt. Sandboxed Bash or a PreToolUse hook is the way to
make this airtight.

When you add an entry, put it on the right side of that line and say why here
if it isn't obvious. Personal overrides, stricter or looser, go in
`.claude/settings.local.json`.
<!-- /seed:permissions-baseline -->
