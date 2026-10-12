<!-- seed:permissions-baseline -->
## `settings.json` permissions

Some commands are **allowed without a prompt**: inspecting the repository,
building it, testing it, reading CI and PR status, and recording work in
**local** git. That covers everything needed to do a piece of work and commit
it. An agent that has to ask permission to run the test suite gets blanket
approval by the third prompt, which is worse than a considered list.

Other commands **always prompt**. That includes anything that **publishes**
(`git push`, `git tag`, `gh pr create`, `gh release`, package publishing),
**rewrites history** (`git reset`, `git rebase`, `git clean`), **deletes or moves
files** (`rm`, `mv`, `cp`), **adds a dependency**, or **reaches the network**
(`curl`, `wget`, `ssh`, `gh api`).

Three rules keep that line honest:

- **A boundary is only as strong as its most general member.** `node -e`,
  `python -c`, and `npx -y` are general-purpose interpreters. They can fetch,
  delete, and run `git push` themselves. They belong in `ask`, never `allow`.
- **Some writes look like searches.** `find -delete` and `-exec`, `sed -i`,
  `awk 'print >'`, and `xargs` can all modify files, so they prompt too.
- **Secrets are denied, not just unlisted.** `.env*` and key files are in
  `deny`, so they never enter the agent's context by accident.

Some commands are allowed on purpose:

- **Project scripts** (`npm run`, `node scripts/`, `dotnet build`, `pytest`) run
  code from this repository. That's a trust decision: those files are
  version-controlled and reviewed, and no workflow survives a prompt for every
  test run.
- **Local git includes verbs that can discard uncommitted work**, such as
  `git checkout --`, `git restore`, and `git stash`. The list protects
  *committed* history and anything already published, not the working tree.

When you add an entry, put it on the right side of that line and say why here
if it isn't obvious.
<!-- /seed:permissions-baseline -->
