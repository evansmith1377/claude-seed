<!-- seed:permissions-baseline -->
## `settings.json` permissions

Some commands are **allowed without a prompt**: inspecting the repository,
building it, testing it, reading CI and PR status, and recording work in
**local** git. That covers everything needed to do a piece of work and commit
it. An agent that has to ask permission to run the test suite gets blanket
approval by the third prompt, which is worse than a considered list.

Other commands **always prompt**. That includes anything that **publishes**
(`git push`, `git tag`, `gh pr create`, `gh release`, package publishing),
**rewrites history** (`git reset`, `git rebase`, `git clean`), **deletes or moves
files** (`rm`, `mv`, `cp`), **adds a dependency**, or **reaches the network**
(`curl`, `wget`, `ssh`, `gh api`).

Three rules keep that line honest:

- **A boundary is only as strong as its most general member.** `node -e`,
  `python -c`, `npx -y`, `pwsh -Command` and `Invoke-Expression` are
  general-purpose interpreters. They can fetch, delete, and run `git push`
  themselves. They belong in `ask`, never `allow`. `Bash(...)` rules don't
  bind the PowerShell tool, which has its own `PowerShell(...)` rules.
- **Some writes look like searches.** `find -delete` and `-exec`, `sed -i`,
  `awk 'print >'`, and `xargs` can all modify files, so they prompt too. So
  do `--output` on any git command (`git log --output=<file>` writes where it
  likes, a hook script included) and `git fetch --upload-pack` (`--upl` for
  short), which runs a command. Git's global options (`git -c`, `-C`,
  `--exec-path`) come before the subcommand, where no allow matches them.
  `git fetch` from a named remote is allowed. With a URL or a refspec (any
  `:`) it asks, because it can send data to any host or move a branch the
  way `git branch -f` does. The rule is `git fetch *:**`, since a rule that
  ends in `:*` means "followed by anything".
- **Secrets are denied, not just unlisted.** `.env`, `.env.*`, `*.env` and key files, at any
  depth, are in `deny`, which stops Claude's file tools (Read, Grep, Glob) from loading them
  by accident. It does **not** bind the shell: allowed commands such as `cat`,
  `sort` or `git show` can still print them. Taking a few readers off `allow`
  wouldn't close that (there are always others) and would make every
  `git log | head` prompt. claude-seed's `guard-secrets` hook, where
  installed, refuses shell commands that name a secret file, which covers the
  accidental case. Where secrets
  must be unreadable, use sandboxed Bash with `sandbox.filesystem.denyRead`
  (macOS, Linux and WSL2). The `Read(...)` denies here are not documented to
  bind the sandbox.

Some commands are allowed on purpose:

- **Project scripts are allowed by name, not wholesale.** `npm test`,
  `npm run typecheck` or `dotnet build` run code from this repository, which is
  version-controlled and reviewed, and no workflow survives a prompt for every
  test run. But a blanket `npm run:*` would also let a script that runs
  `docker compose up`, deploys or publishes skip the prompt its commands would
  get on their own. So each script is allowed by name, after reading what it
  runs.
- **Local git includes verbs that can discard uncommitted work**, such as
  `git checkout --`, `git restore`, and `git stash`. The list protects
  *committed* history and anything already published, not the working tree.
  The common **force** forms are the exception, and are in `ask`, which
  overrides the broader `allow`: those that can overwrite a branch and orphan
  unpushed commits (`git branch -D`/`-f`/`-M`/`-C`, `git checkout -B`,
  `git switch -C`) and those that throw work away without the usual safety
  check (`git checkout -f`, `git switch -f`/`--discard-changes`,
  `git stash drop`/`clear`). They prompt before or after the branch name
  (`git branch old -D`), and in the shortest abbreviation git accepts
  (`--forc`). Rules match text, so a combined flag (`git branch -Df`) or, in
  Bash, a quote or backslash inside an option (`--out''put`) still gets through. The
  PowerShell tool parses the command first, and `--%`, splatting
  (`git @args`) or a `$env:` assignment make it prompt. Sandboxed Bash or a
  PreToolUse hook is the way to make this airtight.

When you add an entry, put it on the right side of that line and say why here
if it isn't obvious.
<!-- /seed:permissions-baseline -->
