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
- **From an agent session, release by dispatching the release workflow**
  (`gh workflow run`, which asks first), never by pushing a tag. Pushed with
  your credentials, a tag starts the release with no prompt; pushed with a
  workflow's `GITHUB_TOKEN`, it silently starts nothing. Either way the
  release isn't the visible, approved step it should be.
- **Renaming or removing the `{{REQUIRED_CHECK}}` job blocks every PR.**
  Update `.github/rulesets/default-branch.json` in the same PR, and tell the
  user to re-apply it after merge. GitHub doesn't read the file, and
  applying it needs admin.
<!-- /seed:github-hygiene -->
