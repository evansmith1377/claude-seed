# Contributing a capability

A capability is one directory and one catalog entry. This page is the
step-by-step. `CLAUDE.md` § *Writing capabilities* sets the quality bar.

## 1. Decide what it is

| `kind` | Installs to | Example |
|---|---|---|
| `agents` | `.claude/agents/*.md` | a roster |
| `skill` | `.claude/skills/<name>/` | modern-web-guidance, /panel |
| `prompts` | `.claude/skills/<name>/` with `disable-model-invocation: true` | /adr, /handoff |
| `settings` | `.claude/settings.json` (merged) | permission baseline |
| `hook` | `.claude/hooks/*` + a `settings.json` registration | session-start-node |
| `claude-md` | a marked section in `CLAUDE.md` / `AGENTS.md` / `.claude/README.md` | house style |
| `docs` | `docs/…` | design record |
| `github` | `.github/…` (workflows, dependabot, templates) | github-hygiene |

Prompts are skills because Claude Code merged custom commands into skills. A
skill with `disable-model-invocation: true` runs only when the user types
`/name`, which is what a prompt is.

If it's several related things a user might want only some of, give it
**members**. If it's the same thing in different flavors for different stacks,
give it **variants**. Variants are layered by default: a target picks any
number of them, each copied on top of `files/`. If they are alternatives that
a target must pick exactly one of (two ways to deliver the same skill), set
`"variantMode": "one"`. Then `files/` is optional and holds only what every
variant shares, and no variant may contain a path that `files/` also has.
Exclusive variants can't be combined with members.

## 2. Create the directory

```
capabilities/<id>/
  CAPABILITY.md
  files/…             exactly as it should appear relative to the target root
  variants/<name>/…   optional
```

`<id>` is kebab-case and permanent (see CLAUDE.md § *Changing things safely*).

## 3. Write `CAPABILITY.md`

The seeding agent reads it. Use these sections, in this order:

```markdown
# <Title>

## Purpose
Two or three sentences: what problem this solves in a repo, and for whom.

## What gets installed
Each destination path and one line on what it is. Note members/variants.

## Install notes
Instructions for the seeding agent that SEEDING.md's defaults don't cover:
how to fill a placeholder, what to adapt for an unusual stack, prerequisites to
check. If the capability writes files at seed time instead of copying them,
say so and give their naming pattern (`.claude/agents/lens-*.md`). Do the same
for copied skeletons the project then owns (`docs/PLAN.md`). SEEDING.md locks
both under `generated`. Write "None beyond the defaults." if there are none.

## Interview
Questions only the user can answer, each with the options you'd offer and
which is the default. Write "None." if there are none. Never list a question
the survey can answer.

## After install
What the user should know or do: how to invoke it, a session restart, etc.
```

## 4. Add the catalog entry

Every field is shown for reference; they don't all combine (see `variantMode`
in §1 and `plugin` below).

```jsonc
{
  "id": "roster-example",          // required; = directory name
  "group": "Rosters",              // required; one of catalog.groups
  "kind": "agents",                // required; see table above
  "title": "Example roster",       // required; short; shown as the option label
  "summary": "…",                  // required; one or two sentences; shown as the option description
  "recommendWhen": "…",            // required; heuristic the seeding agent applies to its survey
  "members": [                     // optional
    { "id": "example-agent", "paths": [".claude/agents/example-agent.md"] }
  ],
  "variants": ["node"],            // optional; each needs variants/<name>/
  "variantMode": "one",            // optional; exactly one variant is installed (see §1)
  "plugin": true,                  // optional; also offered as a plugin (see below)
  "placeholders": ["TEST_COMMAND"],// optional; every {{TOKEN}} used in files/ and variants/
  "requires": ["other-id"],        // optional; installed together
  "conflicts": ["other-id"],       // optional; alternatives, never installed together (list it on both)
  "upstream": { "repo": "…", "path": "…", "commit": "…", "license": "…", "variant": "…" } // vendored content only
}
```

`upstream.variant` names the variant that holds the vendored tree, when only
one does. The placeholder scan and the LICENSE check then apply to that
variant alone. Without it, the whole capability counts as vendored.

`"plugin": true` publishes `files/.claude` as a plugin of the same name in
`.claude-plugin/marketplace.json`, which `node scripts/validate.mjs
--catalog-md` generates from the catalog's top-level `marketplace` (name,
description, owner) and each plugin entry. Set it only when a copy would need no adapting: kind
`agents` or `skill`, no placeholders, variants or upstream, nothing under
`files/` except `.claude/agents/*.md` and `.claude/skills/`, and no
`permissionMode`, `hooks`, `mcpServers` or `initialPrompt` in agent
frontmatter, which plugin agents ignore. The plugin name is the `id`, so it is
as permanent as the `id`: renaming it or removing `"plugin": true` is a
**Breaking** CHANGELOG entry plus a `renames` entry in the catalog's
`marketplace` block (`"old": "new"`, or `"old": null` when withdrawn), which
the generated marketplace carries. Skills that list agents must also find them by their
plugin name (`roster-review:code-reviewer`).

Member `paths` are relative to `files/`. A path ending in `/` means the whole
directory.

## 5. Placeholders

Use `{{UPPER_SNAKE}}`. Reuse existing names where the meaning matches. The
current set is:

| Placeholder | Meaning |
|---|---|
| `{{CHECK_COMMAND}}` | The single command that runs everything CI gates on that can run locally (lint, typecheck, tests). See SEEDING.md § Placeholders. |
| `{{TEST_COMMAND}}` | The test suite alone. |
| `{{PROJECT_NAME}}` | The project's human name. |
| `{{DOTNET_MAJOR}}` | The .NET SDK major, as a bare number (`10`). |
| `{{SOLUTION_PATH}}` | The `.sln`/`.slnx` CI builds, relative to the repo root. |
| `{{SOURCE_PATTERN}}` | The body of a JavaScript regex literal matching the paths whose behavior the docs describe (`^src\/`). |
| `{{REQUIRED_CHECK}}` | The check-run name a PR must pass: the CI job's `name:` (or its id if it has none), as shown in the PR's checks list. |
| `{{FLAKE_POLICY}}` | Where the repo's flaky-test policy lives: a path and section, or a short clause. |
| `{{MERGE_METHOD}}` | The PR merge method the repo uses: `squash`, `merge` or `rebase`. |

Write the sentence around a placeholder so that deleting the whole sentence
still reads correctly, because that's what happens when the target has no value
for it.

## 5a. Workflows and hooks

**Workflows** under `files/.github/workflows/` pin every action to a full SHA
with a `# vX.Y.Z` comment, declare a top-level `permissions:`, and set
`timeout-minutes` on every job. The validator enforces all three, because a
shipped workflow runs in repos that never reviewed it, and a hung job without a
timeout burns six hours of their Actions minutes. Resolve a tag's SHA with `gh api repos/<owner>/<repo>/commits/<tag> --jq .sha`.

**Hooks** that make a decision (block, allow, rewrite) ship tests in
`capabilities/<id>/tests/*.sh`. Tests sit beside `files/`, so they are never
copied into targets. `validate.mjs` runs them when bash is available, and CI
always does. A test exits non-zero on failure and prints the failing case.

## 6. Agent and skill file conventions

**Agents** (`.claude/agents/<name>.md`):

```markdown
---
name: <name>                       # = filename stem
description: <when to use this agent — the main agent routes on this text>
tools: Read, Grep, Glob, Bash      # omit to inherit all; give reviewers read-only
model: inherit
---
<system prompt: role, how to work, output format, boundaries>
```

The `description` is a routing rule, not a bio. Start with what the agent does,
then add "Use when…". Include "Use proactively…" only if you really want it
dispatched without being asked.

**Skills** (`.claude/skills/<name>/SKILL.md`): frontmatter needs `name` (equal
to the directory) and `description`. Add `disable-model-invocation: true` for
user-only commands and `argument-hint` when it takes arguments. `$ARGUMENTS`
expands to what the user typed after the command.

## 7. Check and record

```sh
node scripts/validate.mjs --catalog-md   # regenerate first: a stale CATALOG.md fails the check
node scripts/validate.mjs
```

Add a `CHANGELOG.md` line. Then dry-run a seed into a scratch repo
(`git init /tmp/x`, open a session there) and say "seed this repo from
claude-seed at `<path to this checkout>`". Plain `/seed` uses the cache's
`main`, which doesn't have your change. Read what landed as if you were its
owner.

## Repository settings

This repo is a reference for the settings its capabilities recommend, so they
are kept as files here (github-hygiene's and security-scanning's own formats)
and applied by an admin. GitHub doesn't read the files: after changing one,
run its command again. All are idempotent except the ruleset POST.

```sh
gh api --method PATCH "repos/{owner}/{repo}" --input .github/repo-settings.json
gh api --method PATCH "repos/{owner}/{repo}" --input .github/security-settings.json
gh api --method PUT "repos/{owner}/{repo}/vulnerability-alerts"
gh api --method PUT "repos/{owner}/{repo}/automated-security-fixes"
gh api --method PUT "repos/{owner}/{repo}/private-vulnerability-reporting"
gh repo edit --add-topic claude-code,claude-code-plugins,claude-code-skills,claude-code-subagents,claude-code-hooks,agent-skills,ai-agents,developer-tools,github-actions
```

The ruleset protects `main`: changes arrive by squash-merged PR with
`validate` green and every review thread resolved, and nobody force-pushes or
deletes it. Apply it once, then update it in place after edits (github-hygiene's
After install has the PUT form):

```sh
gh api --method POST "repos/{owner}/{repo}/rulesets" --input .github/rulesets/default-branch.json
```

Releases are cut from the Actions tab with the `release` workflow, after
merging what should ship together. See its header for the tag scheme.

## Re-vendoring upstream content

For capabilities with an `upstream` field. `<tree>` is `files`, or
`variants/<upstream.variant>` when the catalog entry names one:

```sh
git clone --depth 1 https://github.com/<repo>.git /tmp/upstream
rm -rf capabilities/<id>/<tree>/.claude/skills/<name>
cp -r /tmp/upstream/<path> capabilities/<id>/<tree>/.claude/skills/<name>
cp /tmp/upstream/LICENSE capabilities/<id>/<tree>/.claude/skills/<name>/LICENSE
git -C /tmp/upstream rev-parse HEAD   # → catalog.json upstream.commit
```

Then validate, add a CHANGELOG line, and commit as `<id>: re-vendor at <short sha>`.
