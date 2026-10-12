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
  instead of `uv`, do the same. Add `allow` entries for the target's actual
  check scripts if the variant doesn't cover them (for example `make test`).
- **Merging into an existing list:** never weaken the target's choices. If the
  target `allow`s something we put in `ask`, keep the target's entry and list
  the difference in the plan so the user can decide.
- `deny` blocks reading `.env*` and key files. If the target legitimately keeps
  a non-secret `.env.example`, add `"Read(./.env.example)"` to `allow`.

## Interview
None usually. Show the delta in the plan ("adds 36 allow, 23 ask, 4 deny").

## After install
Permissions apply to the next session. Personal overrides go in
`.claude/settings.local.json`, which shouldn't be committed.
