<!-- seed:github-hygiene -->
## GitHub workflows

- **Pin every action to a full commit SHA**, with the release in a trailing
  comment: `uses: actions/checkout@<sha> # v7.0.1`. A tag can be moved to
  different code; a SHA can't. The comment is the only place the version is
  written, so prose never restates it and can't drift. Dependabot keeps the
  pins current.
- **Start from no token permissions.** Set `permissions: {}` (or `contents:
  read`) at the top, and grant each job only what it uses.
- **Pin runner images** (`ubuntu-24.04`, `windows-2025`) for jobs whose output
  ships, so a runner-image bump can't change a release built from the same SHA.
- **Every `upload-artifact` sets `retention-days`**, short for hand-offs
  between jobs. The scheduled purge is a backstop, not the cleanup.
- **From an agent session, release by dispatching the release workflow**
  (`gh workflow run`, which asks first), never by pushing a tag. A tag pushed
  with a token triggers no workflows, so the release silently doesn't happen
  and looks exactly like success.
<!-- /seed:github-hygiene -->
