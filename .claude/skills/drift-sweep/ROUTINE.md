# Running /drift-sweep as a scheduled task

A cloud scheduled task runs the sweep unattended. Create it with `/schedule`
from a local session in claude-seed, or on the web. Read
<https://code.claude.com/docs/en/routines> and
<https://code.claude.com/docs/en/cloud-environments#github-proxy> first,
since this setup depends on both.

## Setup

- **Repositories:** attach claude-seed and every repo to sweep. A session
  with several repos starts in the directory above the clones, so claude-seed's
  skills don't load as `/drift-sweep`; the prompt below points at the skill
  file instead. The GitHub
  proxy refuses repos that aren't attached, public ones included, so a repo
  you seed later must be added to the task too.
- **Environment:** it must allow `platform.claude.com`, where step 1 reads
  the model family. Check the environment's allowlist. Without that host the
  model check is skipped.
- **Connectors:** remove all of them. The sweep needs none, and any connector
  that is included can write.
- **Schedule:** weekly. Locks move only when claude-seed merges, and model
  retirements are announced months ahead.

## The risk to accept

The session can write to every attached repo. That is how cloud GitHub
access works, and the rule "report-only" is enforced by prose, not by a
permission. A swept repo's text could try to steer the session into a push or
an issue. Before you attach repos, turn on branch protection with required
review on claude-seed `main` and on each swept repo's default branch. Then the
worst a hijacked run can do is leave a `claude/` branch or a comment behind,
and a person reviews it. Read the run's transcript, not just its status. A
green run means only that the session exited cleanly.

The issue collects repo names and paths from every swept repo, private ones
included, so `--issue` names a **private** repo to keep it in, and the skill
refuses a public one. Never point it at claude-seed.

## Prompt

Replace the repo list.

```text
Read claude-seed/.claude/skills/drift-sweep/SKILL.md and follow it for:
owner/repo-a owner/repo-b owner/repo-c --issue owner/private-reports-repo

The swept repos and claude-seed are attached to this session and already
cloned, beside each other; run the skill's "in claude-seed" commands with
git -C on the claude-seed clone. The only
write allowed is the "Drift sweep" issue in owner/private-reports-repo. Success is a report that covers every listed repo,
names any that were unreachable, and cites the model-family source.
```

The prompt restates the one write the run may make because a scheduled run
has no user to stop it. Everything else stays in `SKILL.md`, so it lives in
one place.
