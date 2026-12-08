# Catalog

Everything claude-seed can install. A seeding agent shows you the subset that
fits your repo and asks what you want (see [SEEDING.md](SEEDING.md)). Each
capability's `CAPABILITY.md` has the details.

The tables below are generated from `catalog.json` by
`node scripts/validate.mjs --catalog-md`. Edit the catalog, not the tables.

<!-- catalog:start -->

### Rosters

| Capability | What it does | Members |
|---|---|---|
| [`roster-planning`](capabilities/roster-planning/CAPABILITY.md) | Product manager and software architect agents that turn a vague ask into scoped requirements and a design with trade-offs before any code is written. *(also a plugin)* | `product-manager`, `software-architect` |
| [`roster-design`](capabilities/roster-design/CAPABILITY.md) | UX designer, visual designer, accessibility specialist and content designer agents for critiquing and specifying user-facing work. *(also a plugin)* | `ux-designer`, `visual-designer`, `accessibility-specialist`, `content-designer` |
| [`roster-implementation`](capabilities/roster-implementation/CAPABILITY.md) | Frontend, backend, data and platform engineer agents that implement scoped tasks in their area, following the repo's conventions. *(also a plugin)* | `frontend-engineer`, `backend-engineer`, `data-engineer`, `platform-engineer` |
| [`roster-review`](capabilities/roster-review/CAPABILITY.md) | Correctness, security, performance and maintainability reviewers. Read-only; each reports ranked, evidenced findings on a diff or a path. *(also a plugin)* | `code-reviewer`, `security-reviewer`, `performance-reviewer`, `maintainability-reviewer` |
| [`roster-testing`](capabilities/roster-testing/CAPABILITY.md) | Test engineer (unit/integration), end-to-end test engineer, and exploratory QA agent that hunts edge cases and writes reproducible bug reports. | `test-engineer`, `e2e-test-engineer`, `qa-explorer` |
| [`roster-lenses`](capabilities/roster-lenses/CAPABILITY.md) | /add-lens writes read-only agents that review changes as this repo's domain experts, personas and invariant owners, each returning approve / approve-with-changes / block with evidence. /panel lenses convenes them. *(also a plugin)* | `add-lens` |
| [`panel`](capabilities/panel/CAPABILITY.md) | A /panel command that runs the installed roster agents for a stage (plan, design, review, test) in parallel and merges their output into one ranked, de-duplicated result. *(also a plugin)* | — |

### Skills

| Capability | What it does | Members |
|---|---|---|
| [`modern-web-guidance`](capabilities/modern-web-guidance/CAPABILITY.md) | GoogleChrome's searchable, versioned best-practice guides for HTML, CSS and client-side JS (Baseline features, forms, a11y, performance, View Transitions…). Enabled as a plugin that updates upstream, or vendored so it works offline. *(one of: plugin, vendored; vendored: GoogleChrome/modern-web-guidance)* | — |
| [`chrome-extensions`](capabilities/chrome-extensions/CAPABILITY.md) | GoogleChrome's Manifest V3 extension skill: APIs, service workers, content scripts, side panel, and Chrome Web Store publishing and review. *(vendored: GoogleChrome/modern-web-guidance)* | — |
| [`grilling`](capabilities/grilling/CAPABILITY.md) | Matt Pocock's grilling skill, vendored: interviews the user about a plan in rounds of settled-prerequisite questions, each with a recommended answer, until nothing is silently assumed. *(vendored: mattpocock/skills)* | — |

### Workflow

| Capability | What it does | Members |
|---|---|---|
| [`prompts-workflow`](capabilities/prompts-workflow/CAPABILITY.md) | User-invoked commands for recurring work: /plan-feature, /adr, /triage, /ship-check, /handoff, /catchup, /reflect and /correct. | `plan-feature`, `adr`, `triage`, `ship-check`, `handoff`, `catchup`, `reflect`, `correct` |
| [`steward`](capabilities/steward/CAPABILITY.md) | The repo conventions a Claude session follows while watching a PR (pre-push check, whose failure it is, what goes to the owner, how to merge when asked), plus /steward dependabot to bring Dependabot PRs to merge-ready in a safe order. | — |
| [`arena`](capabilities/arena/CAPABILITY.md) | Runs N parallel attempts at a task in isolated worktrees, scores them against a rubric written first, picks a base and grafts in the best of the rest. *(also a plugin)* | — |

### Guardrails

| Capability | What it does | Members |
|---|---|---|
| [`permissions-baseline`](capabilities/permissions-baseline/CAPABILITY.md) | A settings.json permission list for mostly autonomous work: edits, builds, tests, file commands, local git (history rewrites included), feature-branch pushes and PR creation run unprompted; the default branch, tags, releases, force pushes, network, bulk deletes, new dependencies and general-purpose interpreters (sed and awk included) always ask. Stack packs for Node, .NET, Python and PowerShell, and a PowerShell-tool mirror of the git/gh rules for Windows. *(variants: node, dotnet, python, powershell, powershell-tool)* | — |
| [`guard-secrets`](capabilities/guard-secrets/CAPABILITY.md) | Refuses shell commands that name a secret file (.env, *.env, keys, certificates), which the Read denies can't stop, and tells Claude to ask the user to run them. Guards the Bash and PowerShell tools; written in bash, tested, no jq. | — |
| [`session-start-node`](capabilities/session-start-node/CAPABILITY.md) | Puts Claude Code on the web sessions on the Node major .nvmrc names and installs dependencies, asserting the result instead of trusting exit codes. No-op on a developer machine. | — |
| [`session-start-dotnet`](capabilities/session-start-dotnet/CAPABILITY.md) | Installs the project's .NET SDK major in Claude Code on the web sessions (through apt, since the dotnet-install CDN is blocked), restores the solution and asserts the SDK, with optional HTTPS dev-cert trust. No-op on a developer machine. | — |

### GitHub

| Capability | What it does | Members |
|---|---|---|
| [`github-hygiene`](capabilities/github-hygiene/CAPABILITY.md) | A safe artifact purge (7-day TTL, SHA-pinned), grouped Dependabot for actions and packages, a PR template that asks how the change was verified, CLAUDE.md rules for editing workflows (SHA pins, least-privilege tokens, dispatch-based releases, heavy CI off unless RUN_HEAVY_CI is true), an importable default-branch ruleset (squash only, resolved threads, a required check, no force pushes or deletion), and repo settings to apply (delete head branches on merge, squash with PR title and body, auto-merge, update branch). | `artifact-purge`, `dependabot`, `pr-template`, `workflow-conventions`, `ruleset`, `repo-settings` |
| [`claude-github-action`](capabilities/claude-github-action/CAPABILITY.md) | @claude in issues and PR comments hands Claude the task, and each ready PR gets one code-review-plugin pass that posts only high-confidence findings. Actions SHA-pinned (the review plugin tracks upstream), read-only GITHUB_TOKEN (the Claude GitHub App does the writing), bots refused by default. | `mentions`, `auto-review` |
| [`security-scanning`](capabilities/security-scanning/CAPABILITY.md) | CodeQL and dependency review that skip themselves where their terms or the repo's plan don't allow them (such as user-owned private repos), plus a gitleaks scan of new commits on PRs and the default branch and an npm or NuGet audit, which run on any repo, and the repo security settings to switch on (Dependabot alerts and security updates, secret scanning with push protection, private vulnerability reporting), trimmed to what the plan offers. | `codeql`, `dependency-review`, `secret-scan`, `npm-audit`, `nuget-audit`, `security-settings` |

### Docs

| Capability | What it does | Members |
|---|---|---|
| [`claude-md-house-style`](capabilities/claude-md-house-style/CAPABILITY.md) | A CLAUDE.md section with working norms: definition of done, comment discipline, scope control, git etiquette, and what to do when blocked. | — |
| [`design-record`](capabilities/design-record/CAPABILITY.md) | docs/PLAN.md as the living 'how and why' with stable section numbers code can cite, plus docs/adr/ for point-in-time decisions. *(variants: gated)* | — |
| [`docs-sync`](capabilities/docs-sync/CAPABILITY.md) | A CLAUDE.md rule that behavior changes update their docs in the same change, with a where-to-update table built from the repo, plus an optional PR reminder that warns (never fails) when source changes arrive without docs. | `rule`, `docs-check` |

### Stacks

| Capability | What it does | Members |
|---|---|---|
| [`stack-dotnet-service`](capabilities/stack-dotnet-service/CAPABILITY.md) | Best practices for ASP.NET Core APIs and Blazor apps: a supported LTS with a pinned SDK, central package versions, source-generated JSON, one exception-to-status map, xunit v3 with Testcontainers, forward-only migrations, and images built from the tested commit. | — |
| [`stack-dotnet-desktop`](capabilities/stack-dotnet-desktop/CAPABILITY.md) | Best practices for WPF, Avalonia and console apps shipped to Windows: a supported LTS on a pinned runner, format and analyzer gates, state under LocalAppData, a UI thread that never blocks, logic testable without a window, and releases that CI versions and hashes. | — |
| [`stack-node-ts`](capabilities/stack-node-ts/CAPABILITY.md) | Best practices for Node services and monorepos: one pinned Node LTS, no Vercel products or Svelte (Turborepo excepted), pnpm for monorepos, one SQL toolkit, zod at every trust boundary, strict TypeScript, real-database tests, and environment variables checked at startup. | — |
| [`stack-web-frontend`](capabilities/stack-web-frontend/CAPABILITY.md) | Best practices for browser code: modern-web-guidance first, Vite or Astro with no Vercel products or Svelte, a strict CSP that changes with the code, no untrusted innerHTML, colour tokens with light-dark(), WCAG 2.2 AA, no runtime third-party requests, and Playwright without sleeps. | — |
| [`stack-windows-automation`](capabilities/stack-windows-automation/CAPABILITY.md) | Best practices for tools that run from Task Scheduler with nobody watching: report and never guess, idempotent atomic runs, a dry-run, secrets in Credential Manager, standard library first, no working-directory paths, logged deletes, locked-down local UIs, and Windows calls behind a seam. | — |
| [`stack-homelab-deploy`](capabilities/stack-homelab-deploy/CAPABILITY.md) | Rules for apps that run as images on the owner's own host behind a tunnel or reverse proxy: release images from the tested commit, release by dispatch, no public ports, back up before updating with rollback, tested encrypted backups, hardened containers, and agents kept off the host. | — |

<!-- catalog:end -->

## How the rosters fit together

| Stage | Roster | Typical use |
|---|---|---|
| Plan | `product-manager` → `software-architect` | `/plan-feature`, or `/panel plan <feature>` |
| Design | UX, visual, accessibility, content | `/panel design` on UI work |
| Build | frontend, backend, data, platform | Delegating a scoped step from a plan |
| Review | correctness, security, performance, maintainability | `/panel review` before a PR, or `/ship-check` |
| Test | test, e2e, exploratory QA | `/panel test` after implementing |
| Lenses | `lens-*` agents written by `/add-lens` | `/panel lenses` on a diff or plan |

Advisers and reviewers are read-only. Implementers and test writers edit code.
`/panel` runs any stage's installed members in parallel and merges their output
into one ranked list.
