# claude-seed

A library of Claude Code capabilities (agents, skills, prompts, settings, hooks
and CLAUDE.md fragments) that other repositories are **seeded** from. Nothing in
this repo runs in production. Its product is the files under `capabilities/` and
the procedure in `SEEDING.md` that installs them.

## Which situation are you in?

**You were pointed here from another repository** ("seed this repo from
claude-seed", the `/seed` skill, or a link to this repo). Read
[`SEEDING.md`](SEEDING.md) and follow it. The rest of this file is about
maintaining claude-seed itself, and you can stop reading here.

**You are working in this repository** (it is your working directory). Read on.

## Layout

```
catalog.json              the index: one entry per capability (source of truth for metadata)
capabilities/<id>/
  CAPABILITY.md           prose: purpose, install notes, interview questions, after-install
  files/                  mirrored into the target root (files/.claude/x → .claude/x)
  variants/<name>/        optional; layered on top of files/ when that variant is chosen
                          (exactly one is added to files/, which may be empty, when variantMode is "one")
  tests/*.sh              optional; hook tests, run by validate.mjs (never copied to targets)
SEEDING.md                the install/update/remove procedure, written for the target-side agent
CHANGELOG.md              what changed, written for the agent updating seeded repos
CATALOG.md                human-readable catalog (generated from catalog.json; do not hand-edit tables)
.claude-plugin/           marketplace.json: "plugin": true capabilities as plugins (generated; do not hand-edit)
CONTRIBUTING.md           how to author a capability, and the catalog schema
bootstrap/                the user-level /seed launcher skill, its installers, and
                          update-all.ps1 (runs /seed update in every seeded repo)
scripts/validate.mjs      consistency checks and hook tests; CI runs it (.github/workflows/validate.yml)
scripts/blanket-runner.mjs invariant 8's matcher and its must-flag/must-pass cases
scripts/git-rules.mjs     invariant 12's matcher and its must-prompt/must-allow git cases
.claude/skills/           skills for maintaining *this* repo (not seeded anywhere):
                          /add-capability, /harvest to find patterns in other repos,
                          and /drift-sweep to report drift in seeded repos
.github/                  this repo's own CI (validate, CodeQL, secret scan, dependency
                          review, Scorecard), the release workflow, and its settings as
                          files (repo-settings, security-settings, rulesets/); applied by
                          an admin with the commands in CONTRIBUTING.md
.claude/settings.json     this repo seeded from its own permissions-baseline (see
.claude/seed.lock.json)   seed.lock.json); take changes with /seed update, not by hand
```

## Commands

```sh
node scripts/validate.mjs          # all consistency checks and hook tests. Run before every commit.
node scripts/validate.mjs --catalog-md   # regenerate CATALOG.md tables and marketplace.json from catalog.json
```

Node 20+ and no dependencies. There is no `npm install`, and that is deliberate.
A seed repo that needs a toolchain to check itself would be a bad seed.

## Invariants

These are what `validate.mjs` enforces. Know them, so you don't learn them from a
red CI run:

1. Every directory in `capabilities/` has exactly one `catalog.json` entry with
   the same `id`, and the reverse is also true. Each entry has `id`
   (kebab-case, unique), `group` (one of `groups`), `kind` (one of the eight in
   CONTRIBUTING.md §1), `title`, `summary` and `recommendWhen`, and a non-empty
   `files/` unless `variantMode` is `"one"`.
2. Every capability has a `CAPABILITY.md` with the sections **Purpose**,
   **What gets installed**, **Install notes**, **Interview** and **After
   install**, in that order.
3. Every `members[].paths` entry exists under `files/`, and when a capability
   has members, every file under `files/` belongs to exactly one of them.
   Otherwise pruning a member would still install its workflow or fragment.
4. Agent files have frontmatter with `name` (equal to the filename stem) and
   `description`. Skill `SKILL.md` files have `name` (equal to the directory)
   and `description`. This holds in `files/` and in every variant. A
   description containing `: ` or ` #` is double-quoted, or YAML reads it as
   a nested mapping or a comment and the file fails to load.
5. Every `{{PLACEHOLDER}}` used under `files/` or `variants/` is declared in that
   capability's `placeholders`, and every declared placeholder is used.
   Placeholders are `{{UPPER_SNAKE}}`. A near miss (`{{testCommand}}`,
   `{{ TEST_COMMAND }}`, also a capitalised Handlebars `{{Title}}`) fails,
   since it would reach targets unfilled; `{{.Names}}`, `{{end}}` and
   `${{ }}` pass. Vendored content is exempt from this invariant.
6. Every `variants` name has a `variants/<name>/` directory, and every
   directory under `variants/` is declared. `variantMode` accepts only
   `"one"` (exclusive: exactly one is installed), which needs at least two
   variants, each non-empty, no members, and no variant path also in
   `files/`, which may then be empty.
7. JSON files under `files/` and `variants/` are valid. Fragments in
   `CLAUDE.md`, `AGENTS.md` and `.claude/README.md` are wrapped in
   `<!-- seed:<id> -->` … `<!-- /seed:<id> -->`.
8. No settings fragment `allow`s a blanket script runner in `Bash(...)` or
   `PowerShell(...)`: a runner that reaches a wildcard before naming what it
   runs (`npm run:*`, `npx:*`, `node scripts/:*`, `pwsh -File:*`, and
   `awk:*` or `sed:*`, whose first word is a program), or a
   wildcard command (`./scripts/*`, bare `Bash`), in any case or shim
   (`npm.cmd`). Each runs any script unprompted. The cases in
   `scripts/blanket-runner.mjs` are the spec. A variant that mirrors the
   base's git/gh rules as `PowerShell(...)` mirrors all of them, `ask`
   included.
9. Shipped workflows pin every `uses:` to a full SHA with a `# vX.Y.Z` comment,
   have a top-level `permissions:` block, and set `timeout-minutes` on every
   job (a job that calls a reusable workflow can't, and is exempt).
10. `requires` and `conflicts` name real capabilities, and a conflict is
    listed on both sides. Every `capabilities/*/tests/*.sh` passes (skipped
    with a warning when bash is missing locally; CI always runs them).
11. A `"plugin": true` capability is plain agents and skills (CONTRIBUTING.md
    §4), because a plugin can't be adapted per repo: kind `agents` or
    `skill`, no placeholders, variants or upstream, and no `permissionMode`,
    `hooks`, `mcpServers` or `initialPrompt` in agent frontmatter, which
    plugin agents ignore. Plugins need the catalog's `marketplace.name` and
    `owner.name`, and a `marketplace.json` left behind when no capability is
    a plugin fails. `claude plugin validate --strict` passes on the
    marketplace and each plugin (skipped with a warning when `claude` is
    missing or too old, as in CI, so the catalog checks are the gate there).
12. permissions-baseline's git rules, in `Bash(...)` and in the
    `powershell-tool` mirror, prompt on every `MUST_PROMPT` case in
    `scripts/git-rules.mjs` (`git log --output`, `git rebase -x`,
    `git push -f`) and allow every `MUST_ALLOW` case, so a new allow or a
    lost ask can't open a gap. The base's Bash rules do the same for the
    `DELETE_*` (recursive `rm`) and `SHELL_*` (`find -fprint`, `sed`,
    `docker inspect`) cases.
13. `CATALOG.md`'s tables and `.claude-plugin/marketplace.json` match
    `catalog.json` (regenerate with `--catalog-md`; a stale copy fails CI).
    Vendored `upstream` entries have `repo`, `path`, `commit` and `license`,
    and the upstream `LICENSE` beside each vendored `SKILL.md`.
    `upstream.variant` must name a declared variant, and is required when
    `variantMode` and `upstream` are both set. `bootstrap/seed/SKILL.md` has
    `name: seed` and a `description`.

## Writing capabilities

The bar is **"would I be glad this showed up in a new repo?"** Every file here
is copied into repos that did not ask for its specific wording, so:

- **Generic, not vague.** Write for any repo, but say concrete things. "Run the
  project's check command before declaring done" beats "ensure quality." A
  specific instruction with a placeholder beats a vague one without.
- **Earn every line.** Agent and skill prompts are loaded into context on every
  use. A line that doesn't change behavior is a cost paid forever, in every
  seeded repo.
- **Say why.** A rule with its reason survives contact with an edge case. A bare
  rule gets followed off a cliff or ignored. This repo's own docs follow that
  rule, so match them.
- **Read-only by default.** Reviewers, designers and planners report. They don't
  edit. Give `tools:` only what the role needs.
- **No repo-specific facts.** Paths, product names, and team names belong in the
  target's CLAUDE.md, which the seeding agent writes from its survey. They don't
  belong in a capability.

See `CONTRIBUTING.md` for the step-by-step, or run `/add-capability`.

## Vendored upstream content

`modern-web-guidance` and `chrome-extensions` are vendored from
`GoogleChrome/modern-web-guidance` (Apache-2.0), and `grilling` from
`mattpocock/skills` (MIT), each at the commit in its `catalog.json`
`upstream` field. `modern-web-guidance` keeps its copy in
`variants/vendored/`. Do not edit vendored files. To update them, re-vendor at a new
commit by CONTRIBUTING.md § *Re-vendoring upstream content*. Keep the upstream
`LICENSE` beside the `SKILL.md`; `validate.mjs` checks it.

## Changing things safely

Seeded repos lock the hash of every file they received (see SEEDING.md §6). That
means:

- **Edits here are updates there.** Any change under `files/` or `variants/`
  will be offered to every seeded repo on its next update. Batch related
  wording changes instead of trickling them. For a `"plugin": true` capability,
  merging to `main` *is* the release: plugin users get it on their next
  `/plugin marketplace update`, with no lock diff in between.
- **Renames are breaking.** Renaming a capability `id`, a member `id`, or a
  destination path strands the old files in seeded repos. If a rename is worth
  it, add a `CHANGELOG.md` entry under **Breaking** that says what an updating
  agent should do with the old path. A plugin capability's `id` is also its
  plugin name in users' `enabledPlugins`, so renaming it or dropping
  `"plugin": true` is Breaking too: add a `renames` entry (old name → new, or
  `null`) to the catalog's `marketplace` block.
- **Every user-visible change gets a `CHANGELOG.md` line.** The updating agent
  reads it to explain what changed, so write it for that audience.

## Git

Work on a branch. Commit with a message that says what changed in which
capability, for example `roster-review: make security-reviewer cite CWE ids`.
Run `node scripts/validate.mjs` before committing. Don't push unless asked.
