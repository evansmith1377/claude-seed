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
| [`roster-planning`](capabilities/roster-planning/CAPABILITY.md) | Product manager and software architect agents that turn a vague ask into scoped requirements and a design with trade-offs before any code is written. | `product-manager`, `software-architect` |
| [`roster-design`](capabilities/roster-design/CAPABILITY.md) | UX designer, visual designer, accessibility specialist and content designer agents for critiquing and specifying user-facing work. | `ux-designer`, `visual-designer`, `accessibility-specialist`, `content-designer` |
| [`roster-implementation`](capabilities/roster-implementation/CAPABILITY.md) | Frontend, backend, data and platform engineer agents that implement scoped tasks in their area, following the repo's conventions. | `frontend-engineer`, `backend-engineer`, `data-engineer`, `platform-engineer` |
| [`roster-review`](capabilities/roster-review/CAPABILITY.md) | Correctness, security, performance and maintainability reviewers. Read-only; each reports ranked, evidenced findings on a diff or a path. | `code-reviewer`, `security-reviewer`, `performance-reviewer`, `maintainability-reviewer` |
| [`roster-testing`](capabilities/roster-testing/CAPABILITY.md) | Test engineer (unit/integration), end-to-end test engineer, and exploratory QA agent that hunts edge cases and writes reproducible bug reports. | `test-engineer`, `e2e-test-engineer`, `qa-explorer` |
| [`panel`](capabilities/panel/CAPABILITY.md) | A /panel command that runs the installed roster agents for a stage (plan, design, review, test) in parallel and merges their output into one ranked, de-duplicated result. | — |

### Skills

| Capability | What it does | Members |
|---|---|---|
| [`modern-web-guidance`](capabilities/modern-web-guidance/CAPABILITY.md) | GoogleChrome's searchable, versioned best-practice guides for HTML, CSS and client-side JS (Baseline features, forms, a11y, performance, View Transitions…). Vendored so it works offline. *(vendored: GoogleChrome/modern-web-guidance)* | — |
| [`chrome-extensions`](capabilities/chrome-extensions/CAPABILITY.md) | GoogleChrome's Manifest V3 extension skill: APIs, service workers, content scripts, side panel, and Chrome Web Store publishing and review. *(vendored: GoogleChrome/modern-web-guidance)* | — |

### Workflow

| Capability | What it does | Members |
|---|---|---|
| [`prompts-workflow`](capabilities/prompts-workflow/CAPABILITY.md) | User-invoked commands for recurring work: /plan-feature, /adr, /triage, /ship-check and /handoff. | `plan-feature`, `adr`, `triage`, `ship-check`, `handoff` |

### Guardrails

| Capability | What it does | Members |
|---|---|---|
| [`permissions-baseline`](capabilities/permissions-baseline/CAPABILITY.md) | A considered settings.json allow/ask list: inspecting, building, testing and local git run unprompted; publishing, history rewrites, deletes, network and general-purpose interpreters always ask. Stack packs for Node, .NET and Python. *(variants: node, dotnet, python)* | — |
| [`session-start-node`](capabilities/session-start-node/CAPABILITY.md) | Puts Claude Code on the web sessions on the Node major .nvmrc names and installs dependencies, asserting the result instead of trusting exit codes. No-op on a developer machine. | — |

### Docs

| Capability | What it does | Members |
|---|---|---|
| [`claude-md-house-style`](capabilities/claude-md-house-style/CAPABILITY.md) | A CLAUDE.md section with working norms: definition of done, comment discipline, scope control, git etiquette, and what to do when blocked. | — |
| [`design-record`](capabilities/design-record/CAPABILITY.md) | docs/PLAN.md as the living 'how and why' with stable section numbers code can cite, plus docs/adr/ for point-in-time decisions. | — |

<!-- catalog:end -->

## How the rosters fit together

| Stage | Roster | Typical use |
|---|---|---|
| Plan | `product-manager` → `software-architect` | `/plan-feature`, or `/panel plan <feature>` |
| Design | UX, visual, accessibility, content | `/panel design` on UI work |
| Build | frontend, backend, data, platform | Delegating a scoped step from a plan |
| Review | correctness, security, performance, maintainability | `/panel review` before a PR, or `/ship-check` |
| Test | test, e2e, exploratory QA | `/panel test` after implementing |

Advisers and reviewers are read-only. Implementers and test writers edit code.
`/panel` runs any stage's installed members in parallel and merges their output
into one ranked list.
