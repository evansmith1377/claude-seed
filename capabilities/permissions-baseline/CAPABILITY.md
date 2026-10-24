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
  `powershell`.

## Install notes
- **Variant choice comes from the survey**: `package.json` means `node`, a
  `*.csproj`/`*.sln` means `dotnet`, and `pyproject.toml`/`requirements*.txt`
  means `python`, and `*.ps1`/`*.psm1`/`*.psd1` or Pester `*.Tests.ps1` files
  mean `powershell`. Choose several for polyglot repos. Merge each variant's
  `settings.json` onto the base with the same JSON-merge rules used for the
  target.
- **Adapt the pack to the real toolchain.** If the target uses `pnpm`, `yarn`,
  or `bun`, translate the `npm` entries to that tool. If it uses `poetry`
  instead of `uv`, do the same.
- **Allow project scripts one by one**, never a blanket `run:*` (the README
  says why). Read each script the target's checks use and add an entry per
  script, such as `Bash(pnpm run typecheck:*)` or `Bash(make test:*)`. Leave
  scripts that start containers, deploy, publish or reach the network
  unlisted.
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
- **PowerShell rules are separate from Bash rules.** The PowerShell tool (on
  by default on Windows) matches only `PowerShell(...)` rules, and a `Bash(...)`
  rule never binds it. `PowerShell` rules match cmdlet aliases too
  (`rm`/`del` for `Remove-Item`, `iwr`, `irm`, `iex`, `start`) and are
  case-insensitive, while `Bash` rules match the text as written. The
  `powershell` pack therefore puts its interpreter asks (`pwsh -Command`/`-c`,
  `-EncodedCommand`) in both. If the target is worked on from the PowerShell
  tool, offer to mirror the base list as `PowerShell(...)` entries too, or
  `git commit` will prompt there. Mirror the `ask` entries with the `allow`
  ones: `PowerShell(git branch:*)` without the force-form asks would let
  `git branch -D` through.
- **PowerShell scripts are allowed by name, like project scripts.** For each
  `.ps1` the target's checks or CI run, add the exact invocation for both
  tools, such as `Bash(pwsh -NoProfile -File ./build/Test.ps1:*)`,
  `PowerShell(pwsh -NoProfile -File ./build/Test.ps1:*)` and
  `PowerShell(./build/Test.ps1:*)`. Never allow `pwsh -File:*` or `pwsh:*`:
  it runs any script, including one written a moment ago.
- **Never add a `Bash` deny rule for a Windows target** without a `PowerShell`
  rule or `CLAUDE_CODE_USE_POWERSHELL_TOOL=1` beside it. On Windows with Git
  Bash, any `Bash(...)` deny silently turns the PowerShell tool off.
- **Tests that don't run through the stack's usual command.** If CI runs the
  suite some other way (`dotnet exec <path>/Tests.dll`, a script), allow that
  exact command, path included, never the general form.

## Interview
None usually. Show the delta in the plan, counted from the merged result (for example "adds 49 allow, 51 ask, 4 deny" for base plus node).

## After install
Permissions apply to the next session. Personal overrides go in
`.claude/settings.local.json`, which shouldn't be committed.
