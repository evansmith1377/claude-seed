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
- Variants (layered onto the base, also merged): `node`, `dotnet`, `python`.

## Install notes
- **Variant choice comes from the survey**: `package.json` means `node`, a
  `*.csproj`/`*.sln` means `dotnet`, and `pyproject.toml`/`requirements*.txt`
  means `python`. Choose several for polyglot repos. Merge each variant's
  `settings.json` onto the base with the same JSON-merge rules used for the
  target.
- **Adapt the pack to the real toolchain.** If the target uses `pnpm`, `yarn`,
  or `bun`, translate the `npm` entries to that tool. If it uses `poetry`
  instead of `uv`, do the same.
- **Allow project scripts one by one.** Read each script the target's checks
  use (`package.json` scripts, Make targets) and add an exact `allow` entry for
  it, such as `Bash(pnpm run typecheck)` or `Bash(make test)`. Don't add a
  blanket `run:*`. A script that starts containers, deploys, publishes or
  reaches the network stays unlisted, so it prompts like the commands it
  wraps.
- **Merging into an existing list:** never weaken the target's choices. If the
  target `allow`s something we put in `ask`, keep the target's entry and list
  the difference in the plan so the user can decide.
- `deny` blocks reading `.env*` and key files. **Deny beats allow**, so an
  `allow` entry can't re-open a non-secret `.env.example`. If the target needs
  it readable, replace `Read(./.env.*)` with denies for the secret variants it
  actually has (`.env.local`, `.env.*.local`, `.env.production`…) and say so
  in the plan. Otherwise leave it denied.

## Interview
None usually. Show the delta in the plan ("adds 36 allow, 23 ask, 4 deny").

## After install
Permissions apply to the next session. Personal overrides go in
`.claude/settings.local.json`, which shouldn't be committed.
