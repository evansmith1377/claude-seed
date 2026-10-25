# Permission baseline

## Purpose
A deliberate `settings.json` permission list. Routine work (inspect, build,
test, local git) runs without prompts. Anything that publishes, rewrites
history, deletes, reaches the network, or runs a general-purpose interpreter
always asks. Secrets are denied. The reasoning ships with it, in
`.claude/README.md`, because JSON can't hold comments.

## What gets installed
- `.claude/settings.json`: merged. The base list covers git, read-only shell, and `gh` reads.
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
- **Merging into an existing list:** never weaken the target's choices. If the
  target `allow`s something we put in `ask`, keep the target's entry and list
  the difference in the plan so the user can decide.
- `deny` blocks reading `.env*` and key files at any depth (monorepos keep
  per-app `.env` files). The patterns start with `/`, which resolves from the
  settings file's directory; `./` would resolve from wherever the session
  started, so a session opened in a subfolder would miss the root `.env`. **Deny beats allow**, so an
  `allow` entry can't re-open a non-secret `.env.example`. If the target needs
  it readable, replace `Read(/**/.env.*)` with denies for the secret variants it
  actually has (`.env.local`, `.env.*.local`, `.env.production`…) and say so
  in the plan. Otherwise leave it denied.
- **Windows targets, whatever the variant.** The PowerShell tool (on by
  default on Windows) matches only `PowerShell(...)` rules, which also match
  cmdlet aliases (`rm`, `iwr`, `iex`) and ignore case. `Bash(...)` rules never
  bind it, and either tool can launch `pwsh`, so the `powershell` pack's
  interpreter asks are in both. `powershell-tool` mirrors only the git and gh
  rules, `ask` along with `allow` (`PowerShell(git branch:*)` without the
  force-form asks lets `git branch -D` through). The rest of the base doesn't
  carry over: `ls`, `cat`, `rm` and friends are aliases for different cmdlets
  there. When you adapt a base git/gh entry, adapt its mirror the same way.
  Because PowerShell rules ignore case, the force-form asks also catch
  `git switch -c`, `git checkout -b` and `git branch -d`/`-m`/`-c`, which
  then prompt. Say so in the plan. The long forms (`git switch --create`,
  `git branch --delete`) don't prompt.
- **A Bash deny turns the PowerShell tool off.** On Windows with Git Bash, any
  `Bash(...)` deny silently disables it unless a settings file also has a
  scoped `PowerShell(...)` rule or sets `env.CLAUDE_CODE_USE_POWERSHELL_TOOL`
  to `"1"`. `powershell-tool` and `powershell` both ship scoped rules, so
  with either one nothing more is needed. If you add a Bash deny without
  them, set the env var, say so in the plan, and lock it as
  `.claude/settings.json#env:CLAUDE_CODE_USE_POWERSHELL_TOOL` (the hash of
  `"1"`), so removal takes it out with the deny. If the target already set
  it, it is theirs, so don't lock it. Either way, the tool that comes back on
  isn't bound by `Bash(...)` denies: add a `PowerShell(...)` deny for each
  (cmdlet name, which covers its aliases), or list the ones that won't apply
  in the plan.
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
  either one an interpreter. The exact forms still run repo code (tests, and
  any rule modules the repo's analyzer settings name), the same trust as
  `pytest`. Add the target's CI invocation as an exact rule,
  such as `PowerShell(Invoke-Pester -Path ./tests -CI)`, unless it takes
  inline code or a path outside the repo. From the Bash tool, `pwsh -Command`
  always asks, so if CI wraps the call in a script, allow that script by name.
- **Tests that don't run through the stack's usual command.** If CI runs the
  suite some other way (`dotnet exec <path>/Tests.dll`, a script), allow that
  exact command, path included, never the general form.

## Interview
None usually. Show the delta in the plan, counted from the merged result (for example "adds 48 allow, 51 ask, 5 deny" for base plus node).

## After install
Permissions apply to the next session. Personal overrides go in
`.claude/settings.local.json`, which shouldn't be committed.
