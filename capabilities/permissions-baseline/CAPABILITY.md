# Permission baseline

## Purpose
A deliberate `settings.json` permission list for mostly autonomous work.
Edits are accepted, and a whole task runs without prompts up to an open pull
request: inspect, build, test, move and delete files, all local git including
history rewrites, push a feature branch, `gh pr create`. Anything that touches
the default branch, tags or releases, force-pushes, reaches the network beyond
the repo's remotes, bulk-deletes untracked files, adds a dependency, or runs a
general-purpose interpreter (`sed` and `awk` included) always asks. Secrets are denied. The reasoning ships with it, in
`.claude/README.md`, because JSON can't hold comments.

## What gets installed
- `.claude/settings.json`: merged. The base sets `defaultMode: "acceptEdits"`
  and `autoCompactWindow: 400000`, and covers git, everyday shell and file
  commands, and `gh` reads.
- `.claude/README.md`: inserted section explaining where the line is drawn and why.
- Variants (layered onto the base, also merged): `node`, `dotnet`, `python`,
  `powershell`, and `powershell-tool`, the base's git/gh rules as
  `PowerShell(...)` entries.

## Install notes
- **Variant choice comes from the survey**: `package.json` means `node`, a
  `*.csproj`/`*.sln` means `dotnet`, `pyproject.toml`/`requirements*.txt`
  means `python`, and Pester `*.Tests.ps1` or a `PSScriptAnalyzerSettings.psd1`
  means `powershell`. A lone `build.ps1` doesn't: allow that script by name
  instead. `powershell-tool` goes with `powershell`, and with any target
  someone works on from Windows (the seeding session runs there, or the user
  says so). Choose several for polyglot repos. Merge each variant's
  `settings.json` onto the base with the same JSON-merge rules used for the
  target.
- **Adapt the pack to the real toolchain.** If the target uses `pnpm`, `yarn`,
  or `bun`, translate the `npm` entries to that tool. If it uses `poetry`
  instead of `uv`, do the same.
- **Allow project scripts one by one**, never a blanket `run:*` (the README
  says why). Read each script the target's checks use and add an entry per
  script, such as `Bash(pnpm run typecheck:*)` or `Bash(make test:*)`. For a
  `.ps1`, allow the exact invocation in both tools:
  `Bash(pwsh -NoProfile -File ./build/Test.ps1:*)`,
  `PowerShell(pwsh -NoProfile -File ./build/Test.ps1:*)` and
  `PowerShell(./build/Test.ps1:*)`, never `pwsh -File:*`, which runs any
  script, including one written a moment ago. Leave scripts that start
  containers, deploy, publish or reach the network unlisted.
- **Default branch.** The push asks name `main` and `master`. If the
  target's default branch is something else (`develop`, `trunk`), add the
  same `git push *<name>*` ask in both tools. A bare `git push` on the
  default branch names nothing and gets through, so check whether the
  branch is protected on the server (`gh api repos/{owner}/{repo}/branches/<name>/protection`,
  a 404 means not) and, if not, recommend protection in the plan and in the
  after-install summary. Don't turn it on yourself.
- **Merging into an existing list:** never weaken the target's choices. If the
  target `allow`s something we put in `ask`, keep the target's entry and list
  the difference in the plan so the user can decide. The same goes for
  `defaultMode` and `autoCompactWindow`: if the target sets one, keep it and
  say so. `autoCompactWindow` is locked as `#autoCompactWindow`.
- `deny` blocks reading `.env*`, `*.env`, key and certificate bundles
  (`.pem`, `.key`, `.p12`, `.pfx`) and SSH private keys (`id_rsa` and
  friends, by exact name, so `id_rsa.pub` and `id_utils.py` stay readable)
  at any depth (monorepos keep per-app `.env` files). The patterns start
  with `/`, which resolves from the settings file's directory. `./` would
  resolve from wherever the session started, so a session opened in a
  subfolder would miss the root `.env`.
- **The `.env` denies are broader than `guard-secrets`.** They also block
  the templates that hook lets through (`.env.example`, `.env.sample`,
  `.env.template`, `.env.dist`, `.env.defaults`), and `*.env` blocks
  committed non-secret config such as `ci.env`. **Deny beats allow**, so an
  `allow` entry can't re-open one. If the target needs one readable, replace
  the broad pattern (`Read(/**/.env.*)` or `Read(/**/*.env)`) with denies
  for the secret files it actually has (`.env.local`, `.env.*.local`,
  `.env.production`, `api.env`…) and say so in the plan. Otherwise leave
  them denied.
- **Windows targets, whatever the variant.** The PowerShell tool (on by
  default on Windows) matches only `PowerShell(...)` rules, which also match
  cmdlet aliases (`rm`, `iwr`, `iex`) and ignore case. `Bash(...)` rules never
  bind it, and either tool can launch `pwsh`, so the `powershell` pack's
  interpreter asks are in both. `powershell-tool` mirrors only the git and gh
  rules, `ask` along with `allow` (`PowerShell(git rebase:*)` without the
  `--exec` asks lets `git rebase -x <cmd>` through). The rest of the base doesn't
  carry over: `ls`, `cat`, `rm` and friends are aliases for different cmdlets
  there. When you adapt a base git/gh entry, adapt its mirror the same way.
  Before you allow another git command, check its options for any that write
  a file or run a program (`git ls-remote --exec`, `git archive --exec`) and
  add an `ask` for each in both tools, in the `git *--output*` shape. A
  wildcard before the option catches it wherever it sits.
  Because PowerShell rules ignore case, the `git rebase -x` asks also catch
  `git rebase -X <strategy-option>`, which then prompts there. Say so in the
  plan. The long form (`--strategy-option`) doesn't prompt.
- **A Bash deny turns the PowerShell tool off.** On Windows with Git Bash, any
  `Bash(...)` deny silently disables it unless a settings file also has a
  scoped `PowerShell(...)` rule or sets `env.CLAUDE_CODE_USE_POWERSHELL_TOOL`
  to `"1"`. `powershell-tool` and `powershell` ship scoped rules, so either
  one is enough. Without them, set the env var, say so in the plan, and lock
  `#env:CLAUDE_CODE_USE_POWERSHELL_TOOL` so removal takes it out (one the
  target set is theirs: don't lock it). Either way, `Bash(...)` denies don't
  bind the tool that comes back on: mirror each as a `PowerShell(...)` deny on
  the cmdlet name, or list in the plan the ones that won't apply.
- **The `powershell` pack's interpreter asks are best-effort.** `pwsh` accepts
  abbreviated flags (`-enc`, `-nop`) in any order, so no prefix list is
  complete. The boundary is that nothing allows `pwsh` broadly, so unlisted
  forms still prompt. Don't ask on `pwsh:*` itself: ask beats allow, so the
  per-script allows would prompt too.
- **`Invoke-Pester` and `Invoke-ScriptAnalyzer` are allowed only in exact
  forms.** Unlike `pytest`, Pester takes code as an argument
  (`-Container (New-PesterContainer -ScriptBlock {…})`, or a `-Configuration`
  hashtable), and ScriptAnalyzer's `-CustomRulePath` imports any module and
  `-SaveDscDependency` downloads from the Gallery. A prefix rule would make
  either one an interpreter. Add the target's CI invocation as an exact rule,
  such as `PowerShell(Invoke-Pester -Path ./tests -CI)`, unless it takes
  inline code or a path outside the repo. From the Bash tool, `pwsh -Command`
  always asks, so if CI wraps the call in a script, allow that script by name.
- **Tests that don't run through the stack's usual command.** If CI runs the
  suite some other way (`dotnet exec <path>/Tests.dll`, a script), allow that
  exact command, path included, never the general form.

## Interview
None usually. Show the delta in the plan, counted from the merged result (for example "adds 111 allow, 65 ask, 11 deny, and sets defaultMode and autoCompactWindow" for base plus node).

## After install
Permissions apply to the next session. Personal overrides go in
`.claude/settings.local.json`, which shouldn't be committed.
