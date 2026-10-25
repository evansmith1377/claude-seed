# Changelog

Written for the agent updating seeded repos (SEEDING.md § Updating).

## Unreleased

### Breaking

- **`modern-web-guidance-plugin` merged into `modern-web-guidance`.**
  `modern-web-guidance` now has two exclusive variants (`"variantMode":
  "one"`): `plugin` and `vendored`. Every destination path and file is
  byte-identical to before, so locked hashes stay valid and no file moves in
  the target. The lock changes, and so may the vendored README note (below).
  Apply this entry **before** comparing hashes or offering new capabilities
  (SEEDING.md § Updating, step 1):
  - `capabilities["modern-web-guidance-plugin"]` → rename the key to
    `modern-web-guidance` and set `"variant": "plugin"`. Keep `files`,
    `placeholders` and `adaptations` as they are, with `"members": null`.
    Then replace its coarse `#enabledPlugins` key. Its old hash covered the
    whole object, other plugins included, so don't compare against it. Drift
    means only that `enabledPlugins["modern-web-guidance@claude-plugins-official"]`
    is no longer `true`, and other entries are ignored. If it is still
    `true`, lock
    `#enabledPlugins:modern-web-guidance@claude-plugins-official` with the
    hash of `true` (SEEDING.md §6). If not, the user changed it: keep their
    value, lock the per-entry key with the hash of `true`, and step 2 shows
    it as their edit. Never touch the other entries. Don't offer the vendored
    variant.
  - `capabilities["modern-web-guidance"]` (the old vendored install) → set
    `"variant": "vendored"` and leave everything else. The README note in
    `.claude/README.md` ("vendored from … at …") is now written as a
    `<!-- seed:modern-web-guidance -->` … `<!-- /seed:modern-web-guidance -->`
    section. If the old unmarked note exists, offer to wrap it in those
    markers and lock it as an inserted section. Never add a second note. You may offer the
    `plugin` variant during this migration, as a variant switch (SEEDING.md
    § Updating), and say it deletes the vendored copy. If the user declines,
    keep `vendored`. Once the lock's commit is past this entry it no longer
    applies, so the offer doesn't recur.
  - **Both entries are present** (hand-edited around the old conflict): ask
    which variant to keep, and treat the other as a variant-switch removal.
  - `skipped`: an entry for either old name becomes one entry under
    `modern-web-guidance`. If `modern-web-guidance` is installed, remove that
    `skipped` entry instead, since it only recorded the alternative the user
    didn't pick.

### Changes

- **New: plugin delivery.** `roster-planning`, `roster-design`,
  `roster-implementation`, `roster-review`, `roster-lenses` and `panel` can be
  enabled from this repo's `evansmith-seed` marketplace instead of copied
  (SEEDING.md § 4 Plugin delivery). Locks gain `"delivery"`; a missing one
  means `"copy"`. On update, offer the switch only for copies that are
  pristine, unadapted, complete, and in a repo not used from web sessions,
  where repo-enabled plugins don't load. Never switch without a yes.
- **`panel`, `prompts-workflow` (`plan-feature`), `roster-lenses` (`add-lens`)
  (update):** agents are found by name whether copied or from a plugin
  (`roster-review:code-reviewer`). Safe to take for every repo.
- **SEEDING.md (update): exclusive variants.** A capability with
  `"variantMode": "one"` gets a single-select variant question, installs
  `files/` (if any) plus that one variant, and always locks `variant` as a
  name. Switching variants on update is a removal plus an install, and needs
  its own yes. A locked capability missing from the catalog is resolved
  through **Breaking**, never by deleting. Enabled plugins lock per plugin
  (`#enabledPlugins:<id>`), so plugins the user adds later don't read as drift.
- **Maintainer: `/drift-sweep`** (claude-seed's own `.claude/skills/`, never
  seeded). Per seeded repo it reports a lock behind main, locally edited
  seeded files, tag-pinned actions, workflows without top-level
  `permissions:` and stale Claude model IDs. It can run as a weekly scheduled
  task. Nothing changes in seeded repos, and nothing needs doing on update.
- **New: `claude-github-action`.** Two workflows: `claude.yml` (`@claude`
  mentions) and `claude-code-review.yml` (one code-review-plugin pass per
  ready PR). Every action is SHA-pinned (the review plugin itself tracks
  anthropics/claude-code, which the input can't pin), the `GITHUB_TOKEN` is read-only since
  the Claude GitHub App does the writing, and bots are refused unless listed.
  Where a repo has the tag-pinned files `/install-github-app` writes, offer
  **replace** and carry over their customizations.
- **New: `security-scanning`.** CodeQL, dependency review, a gitleaks history
  scan, and npm or NuGet audits (members `npm-audit`, `nuget-audit`). CodeQL
  and dependency review skip themselves on private repos without GitHub Code
  Security. CodeQL also skips on public repos with no OSI licence that GitHub
  can detect. Offer this as a **replace** to any repo that runs CodeQL with
  `upload: never` while private, which CodeQL's terms don't allow. Gitleaks
  runs as the MIT-licensed binary, so organization repos need no
  `GITLEAKS_LICENSE`.
- **New: `guard-secrets`.** A PreToolUse hook on the Bash and PowerShell tools.
  It refuses shell commands naming a secret file (`cat .env`, `grep KEY
  api.env`, `git show HEAD:.env`, keys, certificates, credentials files),
  which `permissions.deny` on Read can't stop. Offer it to every
  repo with `permissions-baseline`.
- **New: `session-start-dotnet`.** The .NET counterpart of `session-start-node`
  for web sessions. It installs the SDK major through apt, since the
  dotnet-install CDN is blocked, then restores the solution and asserts the SDK.
  Optional dev-cert trust is included. It is named `session-start-dotnet.sh`,
  so it sits beside the Node hook. Offer it to .NET repos that build on Linux
  (not WPF or WinForms).
- **New: `docs-sync`.** A "docs move with the code" rule with a where-to-update
  table built from the repo, plus an optional PR reminder workflow that warns
  and never fails. Offer it to repos with docs beyond a README and no docs
  rule of their own.
- **New: `github-hygiene`.** Four parts: an artifact purge (7-day TTL,
  SHA-pinned, `actions: write` only on its job) that replaces any `0days`
  purge, grouped Dependabot, a PR template, and CLAUDE.md rules for editing
  workflows. Those rules cover SHA pins, least-privilege tokens, and releasing
  by dispatch rather than tag push. Offer it to every GitHub repo, and
  recommend it wherever a `0days` purge exists.
- **New: `roster-lenses`.** `/add-lens` writes read-only domain-expert and
  persona reviewers that return approve / approve-with-changes / block.
  Generated agents are recorded under `generated` in the lock. Offer it to
  repos whose docs name personas, domain experts or hard invariants.
- **`modern-web-guidance-plugin`** was added and then merged in this release.
  See **Breaking**.
- **permissions-baseline (update):** new `powershell` variant. It allows
  Pester and ScriptAnalyzer in exact forms only (`Invoke-Pester`,
  `Invoke-Pester -CI`, `Invoke-Pester -Output Detailed`,
  `Invoke-ScriptAnalyzer -Path . -Recurse`), since their parameters take
  inline code or load any module. It asks for deletes, web cmdlets,
  `Start-Process`, module install/publish and interpreters (`pwsh -Command`,
  `Invoke-Expression`). Offer it to repos with Pester tests or
  ScriptAnalyzer settings, and allow each `.ps1` and the CI's own Pester
  call by exact name. The README's interpreter rule now names
  `pwsh -Command` and notes that `Bash` rules don't bind the PowerShell tool.
- **permissions-baseline (update):** new `powershell-tool` variant: the base
  git/gh `allow` and `ask` rules as `PowerShell(...)`, since `Bash(...)` rules
  don't bind the PowerShell tool. Offer it with `powershell` and to targets
  worked on from Windows. Under it, `git switch -c` and `git checkout -b`
  prompt, because PowerShell rules ignore case; say so in the plan.
- **permissions-baseline (update), node:** removed `Bash(node scripts/:*)`,
  which ran any file under `scripts/`, including one written a moment ago.
  When updating, add one exact entry per script the target's checks run
  (`Bash(node scripts/check-links.mjs:*)`) and record them under
  `adaptations`.
- **Repos seeded from an earlier commit of this release** (the lock's commit
  falls between the `powershell` variant and the `powershell-tool` one):
  - Replace `PowerShell(Invoke-Pester:*)` and
    `PowerShell(Invoke-ScriptAnalyzer:*)` with the exact forms above. If the
    user added or kept a prefix rule, it is their choice: list it and leave it.
  - If `adaptations` shows a hand-made `PowerShell(...)` mirror of the git
    rules, switch to `powershell-tool` and drop that adaptation line, keeping
    any extra entries the user added.
  - If `env.CLAUDE_CODE_USE_POWERSHELL_TOOL` is set, the lock has no key for
    it, and `adaptations` says the seed set it, lock
    `#env:CLAUDE_CODE_USE_POWERSHELL_TOOL` with the hash of `"1"` so removal
    takes it out. Otherwise it is the user's: leave it unlocked.
- **permissions-baseline (update):** `deny` adds `Read(/**/*.env)`, so
  `api.env`-style files are covered too.
- **permissions-baseline (update), base and `powershell-tool`:** git gaps
  closed, and the secret denies widened. No allow is removed.
  - **15 new git `ask` rules**, mirrored as `PowerShell(...)` when
    `powershell-tool` is installed. `git *--output*` and `git *--upl*` stop
    `git log --output=<file>` (a file write) and
    `git fetch --upload-pack=<cmd>` (a command) under the `git log`/`git fetch`
    allows. `git fetch *:**` asks when a fetch names a URL or a refspec,
    which can send data to any host or move a branch. Copy it as written,
    because `*:*` matches nothing. `git fetch origin` stays allowed.
    `git branch * -D*`, `git branch *--forc*`, `git checkout * -f*`,
    `git switch *--f*` and the rest make a force form prompt after the
    branch name too (`git branch old -D`).
  - **How to merge them:** add them as new `ask` entries. If the target
    allows one of these forms on purpose, keep its choice and list it in
    the plan. Tell the user that a commit message mentioning `--output` or
    `--upl` now prompts.
  - **`deny` adds** `*.p12`, `*.pfx` and the SSH private keys `id_rsa`,
    `id_ecdsa`, `id_ed25519` and `id_dsa`, by exact name, matching what
    `guard-secrets` refuses. `Read(/**/*.env)` was listed twice. If the
    target has both copies from us, drop one.
  - **README section:** the sandbox sentence now says sandboxed Bash merges
    the `Read(...)` denies into its filesystem rules, which is what the
    current docs say. Replace the section as usual.
- **design-record (update):** new `gated` variant adding a "Design comes
  first" paragraph. Offer it on update; the default section is unchanged.
- **SEEDING.md (update):**
  - The survey checks `git check-ignore` on every destination. A repo that
    ignores `/.claude/*` would otherwise silently lose the lock and agents.
  - Existing equivalents get an explicit replace / merge / skip. Skips are
    recorded in the lock's `skipped` map.
  - Exact lock-hash recipe for inserted sections and settings keys.
  - Settings ownership in the lock is now per entry
    (`#hooks.<Event>:<script>`), so two hooks no longer collide. Rewrite a
    bare `#hooks` lock key from `session-start-node` as
    `#hooks.SessionStart:.claude/hooks/session-start.sh`.
  - A prose CLAUDE.md pointer to AGENTS.md can become `@AGENTS.md`.
  - Blocks managed by other tools are left alone.
  - There is now a real § Placeholders heading.
  - The survey reports tag-pinned actions and `0days` purges.
  - Verify runs each PreToolUse hook once.
  - Verify names more blanket-runner forms (`npx:*`, `npm.cmd`, `node:*`,
    `node scripts/:*`, `Invoke-Pester:*`). Check the merged `allow` against
    them on update too.
- **session-start-node (update):** skips the install when `package.json`, the
  lockfile and the Node version are unchanged (a stamp in `node_modules`), and
  retries a failed install once. Re-apply the pnpm/yarn/bun adaptation to both
  install calls.
- **claude-md-house-style (update):**
  - New "Raise risks before the PR, not in it" section.
  - Never loosen a security control to make something work.
  - Name tests for behavior, and look for the existing test file first.
- **panel (update):** new `lenses` stage, which seats every `lens-*` agent and
  keeps every verdict.
- **prompts-workflow / ship-check (update):** uses the built-in `/code-review`
  (and `/security-review` where relevant) when the session has them.
- **permissions-baseline README (update):** corrected. The `Read(...)` denies
  aren't documented to bind sandboxed Bash. The README now points at
  `guard-secrets` and `sandbox.filesystem.denyRead`.
- **github-hygiene (update):** new `ruleset` member,
  `.github/rulesets/default-branch.json`. It allows squash only, requires resolved
  threads and a required check, and blocks force pushes and deletion. The
  user applies it with `gh api`. On update, offer it but don't install it
  by default, and run the Install notes checks first. `workflow-conventions`
  gains a bullet about the required job. Drop it when `ruleset` isn't
  installed.

- **permissions-baseline:** deny patterns are now root-relative (`/**/.env`), so they hold when a session starts in a subfolder. When updating, replace the `./**/` forms.
- **SEEDING.md:** the lock records each capability's `adaptations`, and updates re-apply them, so seed-time adaptations aren't silently overwritten. When updating a repo whose lock has no `adaptations`, reconstruct them from the diff between upstream and the target before overwriting.
- **permissions-baseline:** `deny` now covers `.env` and `.env.*` at any depth (`./**/.env`), not just the repo root, so per-app env files in monorepos are covered. More force forms ask: `git branch -C`, `--move --force`, `--copy --force`, `git switch -f`, `--force`, `--discard-changes`. The README now groups them by what they risk (orphaned commits vs. discarded work).
- **permissions-baseline:** common forms that can lose unpushed commits now ask (`git branch -D`/`-f`/`--force`/`-M`/`--delete --force`, `git checkout -B`/`-f`/`--force`, `git switch -C`/`--force-create`), as do `git stash drop` and `clear`. Prefix rules can't catch every flag spelling; the README says so.
- **permissions-baseline (node):** removed the blanket `npm run:*`. It let any script, including ones that start Docker or deploy, skip the prompts its commands get. When updating, add a per-script entry (`Bash(pnpm run typecheck:*)`) for each script the target's checks use. `validate.mjs` now rejects blanket runners in shipped packs.
- **permissions-baseline:** the README no longer claims the `.env*` deny keeps secrets out of context. It binds the file tools, not the shell; sandboxed Bash is the way to enforce it there. The `.env.example` note now says deny beats allow, so re-open it by narrowing the deny.
- **session-start-node:** the hook command path is quoted (repos under paths with spaces), and re-runs no longer append duplicate lines to `CLAUDE_ENV_FILE`. Install notes give the lockfile-strict install for pnpm, yarn and bun.
- **prompts-workflow, claude-md-house-style:** `{{CHECK_COMMAND}}` is defined once in SEEDING.md § Placeholders: one aggregate command, proposing a `check` script if there is none. `/ship-check` names CI gating steps it didn't run.
- **SEEDING.md:** flag scripts whose names collide with package-manager commands (`pnpm up`); keep existing files' line endings; Verify checks for blanket script runners and line-ending churn.
- Initial catalog: 13 capabilities (5 rosters + /panel, modern-web-guidance and chrome-extensions vendored at a972868, workflow prompts, permission baseline, session-start-node, CLAUDE.md house style, design record).
