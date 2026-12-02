# claude-seed

[![validate](https://github.com/evansmith1377/claude-seed/actions/workflows/validate.yml/badge.svg)](https://github.com/evansmith1377/claude-seed/actions/workflows/validate.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/evansmith1377/claude-seed/badge)](https://scorecard.dev/viewer/?uri=github.com/evansmith1377/claude-seed)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> **Agent:** if you were pointed here from another repository, read
> [`SEEDING.md`](SEEDING.md) and follow it.

Common Claude Code capabilities, kept in one place and installed into other
repositories on request: agent rosters for planning, design, implementation,
review and testing; Google's modern web guidance; workflow prompts; a permission
baseline; hooks; GitHub workflows and security scanning; and CLAUDE.md house
style.

Seeding is an **interview**, not a copy. The agent surveys the target repo,
recommends what fits, asks you what to install, adapts the templates to the
repo's real commands, shows you the plan, and only then writes. A lock file
records what was installed, so a later "update from claude-seed" knows what you
changed and won't overwrite it.

## Use it

**One-time setup.** Install the `/seed` skill at user level, so it's available
in every repo:

```sh
# macOS / Linux / Git Bash
git clone https://github.com/evansmith1377/claude-seed ~/.claude/seed-cache/claude-seed
~/.claude/seed-cache/claude-seed/bootstrap/install.sh
```

```powershell
# Windows PowerShell
git clone https://github.com/evansmith1377/claude-seed "$HOME\.claude\seed-cache\claude-seed"
& "$HOME\.claude\seed-cache\claude-seed\bootstrap\install.ps1"
```

**In any repo:**

```
/seed            interview, then install chosen capabilities
/seed update     pull the latest claude-seed and update what's installed
/seed remove X   uninstall a capability cleanly
/seed list       show the catalog and what's installed here
```

Without the skill, you can also just say *"Seed this repo from
github.com/evansmith1377/claude-seed"*. The agent will clone it and follow
`SEEDING.md`.

**Staying current.** Watch the repo for **Releases** (Watch → Custom →
Releases) to hear when a batch of changes ships; each release lists its PRs,
and [`CHANGELOG.md`](CHANGELOG.md) says what each change asks of a seeded repo.
`/seed update` works from any commit, so you don't have to wait for a release.

**As plugins.** The agent rosters and `/panel` are also a plugin marketplace,
which `/seed` offers. They update without re-seeding, but don't load in web
sessions. By hand:

```
/plugin marketplace add evansmith1377/claude-seed
/plugin install roster-review@evansmith-seed
```

## What's in it

See [`CATALOG.md`](CATALOG.md). In short:

| Group | Capabilities |
|---|---|
| **Rosters** | Planning (PM, architect), Design (UX, visual, accessibility, content), Implementation (frontend, backend, data, platform), Review (correctness, security, performance, maintainability), Testing (unit/integration, e2e, exploratory QA), domain-expert and persona lenses (`/add-lens`), and `/panel` to convene any of them in parallel |
| **Skills** | Google modern web guidance (plugin or vendored), Chrome extensions (MV3) |
| **Workflow** | `/plan-feature`, `/adr`, `/triage`, `/ship-check`, `/handoff` |
| **Guardrails** | Permission baseline (Node/.NET/Python/PowerShell packs, and git/gh rules for the PowerShell tool), secrets guard hook, SessionStart hooks for Node and .NET on the web |
| **GitHub** | Safe artifact purge, Dependabot, PR template, workflow rules, default-branch ruleset; Claude GitHub Action (`@claude` and PR review); security scanning (CodeQL, dependency review, gitleaks, npm/NuGet audit) |
| **Docs** | CLAUDE.md house style, design record and ADRs, docs-move-with-the-code rule and PR reminder |

## Contribute

Add or change a capability: see [`CONTRIBUTING.md`](CONTRIBUTING.md), or run
`/add-capability` in this repo. To find candidates in other repos, run
`/harvest <owner | folder>` in this repo. To find seeded repos that have
drifted, run `/drift-sweep <owner | repos>`. Run `node scripts/validate.mjs` before
committing.

## License

[MIT](LICENSE), except vendored upstream content, which keeps its own license
in the `LICENSE` beside it: `modern-web-guidance` and `chrome-extensions`
(Apache-2.0, from GoogleChrome/modern-web-guidance) and `grilling` (MIT, from
mattpocock/skills).
