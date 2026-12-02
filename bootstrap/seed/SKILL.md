---
name: seed
description: Seed the current repository with shared Claude Code capabilities (agent rosters, skills like Google modern web guidance, workflow prompts, permission baselines, hooks, CLAUDE.md house style) from the evansmith1377/claude-seed repo — interviewing the user on what to add. Also updates or removes previously seeded capabilities. Use when the user says /seed, "seed this repo", "update from claude-seed", or asks to add shared agents/skills from claude-seed.
argument-hint: "[update | remove <capability-id> | list]"
---

# /seed

Arguments: `$ARGUMENTS`

This skill is a thin launcher. The real procedure lives in the claude-seed repo
itself, so it is versioned alongside the capabilities it installs. Don't work
from memory of a previous run. Read it fresh every time.

## 1. Fetch the source

```sh
SEED="$HOME/.claude/seed-cache/claude-seed"
if [ -d "$SEED/.git" ]; then
  git -C "$SEED" status --porcelain    # must print nothing
  git -C "$SEED" switch -q main         # undoes a seed from another ref (SEEDING.md §0)
  git -C "$SEED" pull --ff-only
else
  git clone https://github.com/evansmith1377/claude-seed "$SEED"
fi
git -C "$SEED" rev-parse HEAD
```

On Windows PowerShell, use `$HOME\.claude\seed-cache\claude-seed` and run the
same git commands one at a time.

If `git` is missing or the clone fails, stop and tell the user why. The repo
is public, so no login is needed. If `status` prints anything, the cache
has local changes: don't switch, pull or discard them. Tell the user where the
cache is and stop. Stop the same way if `switch` or `pull` fails.

## 2. Follow the procedure

Read `$SEED/SEEDING.md` in full and follow it, with the current working
directory as the **target**. The mode comes from the arguments:

| Arguments | Mode |
|---|---|
| *(none)* | Fresh seed. If `.claude/seed.lock.json` exists, SEEDING.md switches to update mode on its own. |
| `update` | Update (SEEDING.md § Updating). |
| `remove <id>` | Remove that capability (SEEDING.md § Removing). |
| `list` | Read `$SEED/catalog.json`. Print the capabilities grouped by `group`, marking which are installed per the target's lock. Don't change anything. |

## Guardrails

- The target is the working directory. Never write into the seed cache.
- Never write before the user has confirmed the plan (SEEDING.md §3).
- Never commit or push in the target unless the user asks.
