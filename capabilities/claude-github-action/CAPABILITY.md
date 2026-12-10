# Claude GitHub Action

## Purpose
Claude in the repo's GitHub flow: `@claude` in an issue or PR comment hands it
the task, and every ready PR gets one review that posts only high-confidence
findings. These are the workflows `/install-github-app` writes, but with every
action pinned to a SHA (the review plugin can't be; see its header), a read-only `GITHUB_TOKEN` and a run-time cap, so
seeded repos don't each have to harden their own copy.

## What gets installed
- `.github/workflows/claude.yml`: runs Claude on `@claude` in a new issue, a PR comment or a review. It can push branches and comment through the Claude GitHub App, and it can read CI results. Member `mentions`.
- `.github/workflows/claude-code-review.yml`: runs Anthropic's `code-review` plugin with `--comment` on each non-draft, same-repo PR when it is opened or marked ready. Runs triggered by unlisted bots are skipped. Member `auto-review`.

## Install notes
- **Heavy CI gate.** `auto-review` runs only when the repository variable
  `RUN_HEAVY_CI` is `true` (see github-hygiene's workflow conventions), since
  each review bills the Claude account. `@claude` mentions always run, so
  `@claude review this PR` reviews one PR on demand.
- **Prerequisite: the Claude GitHub App.** Both workflows write through the
  App's token, so keep `GITHUB_TOKEN` read-only. Only if the user won't
  install the App, pass `github_token:`, add `contents`, `pull-requests` and
  `issues: write`, and tell them Claude then acts as `github-actions`.
- **Auth secret.** Both files pass `CLAUDE_CODE_OAUTH_TOKEN` and
  `ANTHROPIC_API_KEY`, and a missing secret is empty, so no edit is needed.
  The repo should define exactly one. If `gh secret list` (read-only, needs
  admin) shows neither, or fails, tell the user to run `/install-github-app`
  in Claude Code, or to install https://github.com/apps/claude and add the
  secret they chose. Don't set secrets yourself.
- **Allowed bots** come from the `CLAUDE_ALLOWED_BOTS` repo variable, so no
  file edit is needed. Unset, every bot is refused. If the user names bots,
  offer `gh variable set CLAUDE_ALLOWED_BOTS --body "dependabot[bot],renovate[bot]"`
  (it asks first): full logins with `[bot]` and no spaces, because the
  review guard matches them exactly. Dependabot-started runs only see
  Dependabot secrets, so the user must also add theirs with
  `--app dependabot`. Never set `*` on a public repo, because any GitHub App
  could then trigger Claude with a prompt it controls.
- **Label-only review.** Set the trigger to `types: [labeled]` and prepend
  `github.event.label.name == 'claude-review' &&` to the job's `if:`, keeping
  the other guards. Tell the user to create the label
  (`gh label create claude-review` asks first).
- **Full-history checkout.** `claude.yml` checks out with `fetch-depth: 0` so
  `@claude` can diff a PR against its base. On a very large repo, if the
  clone time matters, offer adding `filter: blob:none` beside it (history
  stays, file contents download on demand); don't lower the depth instead.
- **Pins.** Nothing here bumps the action's SHA. Offer github-hygiene's
  `dependabot` member if the repo has no Dependabot or Renovate.
- **Public repos.** `@claude` reads the whole thread, including comments from
  people without write access, and acts on them with write access. Say so in
  the plan. Offer `exclude_comments_by_actor` if the user wants to shut out
  specific accounts.
- **Existing equivalents:** `claude.yml` and `claude-code-review.yml` from
  `/install-github-app`, usually pinned to `@v1` with `pull-requests` and
  `issues` permissions, or any other workflow using
  `anthropics/claude-code-action`. Recommend **replace**. Carry over custom
  `prompt`, `claude_args`, `settings` and `paths:` filters. Move an
  `allowed_bots` list into `CLAUDE_ALLOWED_BOTS`.

## Interview
- **Which secret will you add?** Ask only when neither exists. Options:
  *Claude subscription, `CLAUDE_CODE_OAUTH_TOKEN` (Recommended)*, billed to
  the user's Pro/Max/Team plan; *Anthropic API key, `ANTHROPIC_API_KEY`*,
  billed as API usage.
- **When should PRs be reviewed?** Ask only if `auto-review` is chosen.
  Options: *Every PR, once, when opened or marked ready (Recommended)*;
  *Only PRs labeled `claude-review`*.
- **Which bots may trigger Claude?** Options: *None (Recommended)*; *These
  bots: …*, prefilled with the bots the survey saw opening PRs or commenting,
  such as `dependabot[bot]` or `renovate[bot]`.

## After install
Nothing runs until the files are on the default branch. The App token
exchange refuses a workflow that isn't there yet or that the PR changes, and
the action then skips with a warning. So the PR that adds them won't review
itself, and neither will a later PR that edits them. After merging, comment
`@claude` on an issue to test it.

The plugin reviews a PR only once, and it doesn't run at all if Claude has
already commented there, `@claude` replies included. For a second pass,
comment `@claude review this PR`. Each run is billed to the secret's account.
