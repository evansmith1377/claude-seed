<!-- seed:github-hygiene -->
## GitHub workflows

- **Pin every action to a full commit SHA**, with the release in a trailing
  comment: `uses: actions/checkout@<sha> # v7.0.1`. A tag can be moved to
  different code; a SHA can't. Dependabot keeps the pins current.
- **Start from no token permissions.** Set `permissions: {}` (or `contents:
  read`) at the top, and grant each job only what it uses.
- **Pin runner images** (`ubuntu-24.04`, `windows-2025`) for jobs whose output
  ships, so a runner-image bump can't change a release built from the same SHA.
- **Every `upload-artifact` sets `retention-days`**, short for hand-offs
  between jobs. The scheduled purge is a backstop, not the cleanup.
- **Spend minutes only on runs that can matter.** Every job sets
  `timeout-minutes` (a hung job otherwise burns six hours). Every workflow
  triggered by `pull_request` has a `concurrency` group that cancels
  superseded PR runs but never runs on the default branch
  (`cancel-in-progress: ${{ github.event_name == 'pull_request' }}`).
  `push` triggers name the default branch, since a branch push is already
  covered by its PR. Expensive jobs (image builds, e2e) get `paths` filters
  when nothing outside those paths can change their result, unless the job is
  a required check: a filtered required check never reports and blocks the PR.
- **Heavy CI is off unless the repository variable `RUN_HEAVY_CI` is
  `true`.** Jobs that cost real minutes (tests, builds, e2e, image builds,
  CodeQL, audits, the Claude PR review) carry
  `if: ${{ vars.RUN_HEAVY_CI == 'true' || github.event_name == 'workflow_dispatch' }}`.
  A skipped job still satisfies a required check, so a green PR proves
  nothing about them: run `{{CHECK_COMMAND}}` locally before merging and say
  so in the PR, or run one branch's full suite with
  `gh workflow run <workflow file> --ref <branch>`. Cheap guards (secret
  scan, dependency review) and deploy and release workflows are never gated.
  A new costly job takes the same `if:`, and its workflow a
  `workflow_dispatch:` trigger. To turn heavy CI on:
  `gh variable set RUN_HEAVY_CI --body true`.
- **From an agent session, release by dispatching the release workflow**
  (`gh workflow run`, which asks first), never by pushing a tag. Pushed with
  your credentials, a tag starts the release behind an ordinary `git push`
  prompt that doesn't say it releases; pushed with a workflow's
  `GITHUB_TOKEN`, it silently starts nothing.
- **Renaming or removing the `{{REQUIRED_CHECK}}` job blocks every PR.**
  Update `.github/rulesets/default-branch.json` in the same PR, and tell the
  user to re-apply it after merge. GitHub doesn't read the file, and
  applying it needs admin.
<!-- /seed:github-hygiene -->
