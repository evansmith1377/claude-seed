# GitHub repo hygiene

## Purpose
The GitHub plumbing every repo ends up hand-writing, done once and carefully:
an artifact purge that can't delete the artifact a release is about to use,
Dependabot that keeps SHA pins from rotting, a PR template that asks how the
change was verified, and the workflow rules (SHA pins, least-privilege tokens,
dispatch-based releases) that an agent editing CI should follow.

## What gets installed
- `.github/workflows/artifact-ttl-purge.yml`: twice-monthly purge of artifacts older than 7 days, via `evansmith1377/artifact-ttl-purge`, SHA-pinned, with `actions: write` on its one job only. Member `artifact-purge`.
- `.github/dependabot.yml`: monthly, grouped updates (security, minor/patch and major each in one PR) for GitHub Actions, plus one entry per package ecosystem the survey finds. Member `dependabot`.
- `.github/pull_request_template.md`: what, why, how it was verified, what to push back on. Uses `{{CHECK_COMMAND}}`. Member `pr-template`.
- `CLAUDE.md` (or `AGENTS.md`): inserted section of workflow rules. Member `workflow-conventions`.
- `.github/rulesets/default-branch.json`: a repository ruleset for the default branch. It allows squash merges only, requires resolved review threads, requires `{{REQUIRED_CHECK}}` to pass on an up-to-date branch, and blocks force pushes and deletion. GitHub doesn't read it from the repo, so the user applies it (see After install). Member `ruleset`.
- `.github/repo-settings.json`: repository settings: delete head branches on merge, squash merges only with the PR title and body as the commit, auto-merge (off where the default branch can't be protected) and the "Update branch" button. Applied by the user like the ruleset. Member `repo-settings`.

## Install notes
- **Existing purge workflows** are the equivalent to replace: anything using
  `kolpav/purge-artifacts-action` or `artifact-ttl-purge`, often named
  `nightly-cleanup.yml`. `expire-in: 0days` is the bug this member exists to
  fix.
- **Dependabot ecosystems.** Add one `updates:` entry per ecosystem found:
  `npm` (also covers pnpm and yarn), `nuget` (directory of the `.sln`),
  `pip`/`uv`, `docker` for Dockerfiles. Every entry gets groups, so nothing
  arrives as a one-package PR: a `security-updates` group
  (`applies-to: security-updates`, `patterns: ['*']`), since security updates
  ignore version-update groups; dev-dependency minor and patch together,
  production minor and patch together, and an `<ecosystem>-major` group
  (`update-types: [major]`). Docker and Actions entries take one catch-all
  `patterns: ['*']` group. For anything whose major version is a deliberate decision
  (a native module, a framework), add an `ignore` for semver-major with a
  comment saying why.
- **PR template.** An existing `pull_request_template.md` or
  `PULL_REQUEST_TEMPLATE.md` is the equivalent; default to skip. Add a checklist line for
  each invariant the target's CLAUDE.md lists as hard, such as "API key never
  reaches the client", since the template doubles as a self-audit.
  `{{CHECK_COMMAND}}`: see SEEDING.md § Placeholders.
- **workflow-conventions.** Drop the runner-pinning bullet if nothing the repo
  ships is built in CI, the release bullet if there is no release workflow,
  "Dependabot keeps the pins current" if `dependabot` isn't installed, and
  the ruleset bullet if `ruleset` isn't. If
  the target's CLAUDE.md states a conflicting rule, keep theirs and drop ours.
  Installing these rules doesn't re-pin existing workflows; that's a separate
  change for the user to ask for.
- **Heavy CI gate (workflow-conventions).** The heavy-CI bullet is the one
  rule that does change existing workflows, because a rule that only governs
  new jobs leaves the minutes where they are. When installing it, list in the
  plan every job it gates, then give each one
  `if: ${{ vars.RUN_HEAVY_CI == 'true' || github.event_name == 'workflow_dispatch' }}`
  (joined with `&&` to an `if:` the job already has) and its workflow a
  `workflow_dispatch:` trigger if it lacks one:
  - **Gate** jobs that build, test, run e2e, build images, run Lighthouse,
    scan with CodeQL, audit dependencies or call Claude.
  - **Never gate** a workflow that deploys or releases, or the test steps
    inside one, so a release still proves itself. Nor the secret scan,
    dependency review, docs reminder, artifact purge or `@claude` mentions,
    which cost seconds.
  - A workflow that checks PRs **and** publishes from the default branch
    (builds and pushes an image, deploys a site, cuts a release) keeps its
    publishing runs: gate only its PR runs, with
    `if: ${{ github.event_name != 'pull_request' || vars.RUN_HEAVY_CI == 'true' }}`.
  - A job that `needs:` a gated one is skipped with it. An aggregate gate
    job that runs `if: always()` must treat `skipped` as passing.
  - A required check stays satisfied: GitHub counts a skipped job as passed.
    Name the gated job in the ruleset as before.
  - Ask (Interview) before gating a repo where nothing can run the check
    locally, such as Windows-only builds when the agent runs on Linux.
  If the user wants heavy CI on, keep the gates and tell them to run
  `gh variable set RUN_HEAVY_CI --body true`, so turning it off later is one
  command too.
- **ruleset.** Check these in order, cheapest first:
  - **`{{REQUIRED_CHECK}}`** (meaning: CONTRIBUTING.md § Placeholders). If
    no workflow runs on `pull_request`, skip this member, because a required
    check that never reports blocks every PR. A matrix job reports one check
    per leg (`test (ubuntu-24.04)`), so name a leg, or name the aggregate job
    if there is one. If CI has several PR jobs, pick the one that runs
    `{{CHECK_COMMAND}}`.
  - **Plan.** Run `gh api "repos/{owner}/{repo}/rulesets?includes_parents=false"`.
    A 403 asking to upgrade means a private repo whose owner's plan lacks
    rulesets (Pro for a user, Team for an org). Public repos get rulesets on
    Free. Ask the
    Interview question. A non-empty list is an existing equivalent. So is
    classic branch protection: check
    `gh api "repos/{owner}/{repo}/branches/<default>/protection"` when the
    list is empty. Recommend skip unless the user wants to move to the file.
    Without `?includes_parents=false`, the list also includes org and
    enterprise rulesets (`source_type` other than `Repository`). Count one
    of those as an equivalent only after reading its target and rules with
    `gh api "repos/{owner}/{repo}/rulesets/<id>"`.
  - **`integration_id: 15368`** is the GitHub Actions app. It stops a commit
    status from any other source satisfying the check. Remove the field if
    the check comes from an outside CI service.
  - **Approvals.** `required_approving_review_count` defaults to `0`, so a
    solo maintainer can merge their own PR. `bypass_actors` is empty, so
    admins go through PRs too. That's deliberate, because an agent holding
    the owner's token could otherwise push straight to the branch.

- **repo-settings.** Read the live values first:
  `gh api "repos/{owner}/{repo}" --jq '{delete_branch_on_merge, allow_squash_merge, allow_merge_commit, allow_rebase_merge, squash_merge_commit_title, squash_merge_commit_message, allow_auto_merge, allow_update_branch}'`.
  Put only the keys that differ in the plan, as `key: live → ours`. If none
  differ, skip the member and say the repo already matches. Then adapt:
  - **Merge methods follow the repo's history, not ours.** If
    `git log --merges --oneline -20 origin/HEAD` shows merge commits from PRs,
    or rebase merging is on and in use, ask (Interview) before switching to
    squash-only. If the user keeps their method, drop the three `allow_*_merge`
    keys and the two `squash_merge_commit_*` keys, and record that under
    `adaptations`. When `ruleset` is installed, keep the file's merge methods
    matching its `allowed_merge_methods`, or the merge button offers a method
    the ruleset rejects.
  - **`allow_auto_merge` defaults to off unless the default branch is
    protected.** Auto-merge waits for required checks, so it only means
    something when a ruleset or branch protection requires one, and GitHub
    silently leaves it off on repos that can't have either (private repos on
    a free plan). Use the `ruleset` checks above: if the rulesets call
    returns 403, or it lists none and branch protection returns 404 or 403,
    set `"allow_auto_merge": false` and record that under `adaptations`.
    Keep `true` when protection exists, or when `ruleset` is being installed
    and the user will apply it.
  - Without `ruleset`, `allow_update_branch` still helps, but it matters most
    with the ruleset's up-to-date requirement.

## Interview
- **workflow-conventions, heavy CI:** "Heavy CI (tests, builds, e2e,
  CodeQL, audits, Claude review) is off by default and runs on a manual run
  or when `RUN_HEAVY_CI` is `true`. Keep it off?" Options: *Off, I'll run
  the check locally* (default), or *Gate the jobs but turn it on now*.
- **ruleset, only when the 403 above appears:** "Rulesets on a private repo
  need a paid plan (Pro or Team). Do you have it, or plan to?" Options: *Install the file
  and apply it later* (it does nothing until applied), or *Skip ruleset*
  (default).
- **ruleset:** "How many approving reviews should a PR need?" Options: *0,
  just the check and resolved threads*, or *1*. Default to 0 when
  `git shortlog -sn --since=1.year HEAD` shows one committer (without `HEAD`
  it reads stdin and prints nothing), and to 1 otherwise.
- **repo-settings, only when the history shows merge or rebase merges:**
  "This repo merges PRs with <method>. Switch to squash-only?" Options:
  *Keep <method>* (default), or *Switch to squash*.

## After install
Dependabot starts on its next schedule after the file reaches the default
branch. The purge runs on the 1st and 15th, or on demand from the Actions tab.

**ruleset.** Applying it needs admin on the repo, so the user runs it, not
the seeding agent. Once the file is on the default branch, and after
`{{REQUIRED_CHECK}}` has reported on at least one PR so the name is known to
be right, run from the repo root:

```sh
gh api --method POST "repos/{owner}/{repo}/rulesets" --input .github/rulesets/default-branch.json
```

`gh` fills `{owner}/{repo}` from the current repo, and the quotes keep
PowerShell from reading the braces as a script block. Running POST again
creates a duplicate. To apply a later edit to the file, update the ruleset in
place:

```sh
gh api "repos/{owner}/{repo}/rulesets?includes_parents=false" --jq '.[] | [.id, .name] | @tsv'
gh api --method PUT "repos/{owner}/{repo}/rulesets/<id>" --input .github/rulesets/default-branch.json
```

Replace `<id>` with the id listed beside "Protect default branch". If that name is
missing, the ruleset was never applied or was renamed, so POST instead. If
it appears twice, POST was run twice, so delete the extra under Settings →
Rules first.

Settings → Rules → Rulesets → New ruleset → Import a ruleset accepts the same
file.

**repo-settings.** Also needs admin, so the user runs it. From the repo root:

```sh
gh api --method PATCH "repos/{owner}/{repo}" --input .github/repo-settings.json
```

PATCH is idempotent, so re-run it after any edit to the file. It changes only
the keys in the file.
