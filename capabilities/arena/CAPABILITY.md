# /arena: parallel attempts, best of N

## Purpose
For design and UI work, the first attempt is rarely the best, and one
attempt never shows what it didn't consider. `/arena` runs N independent
attempts at the same task in isolated worktrees, scores them against a rubric
written before they start, picks a base and grafts in the best of the rest.
The idea comes from pstack's `arena` (cursor/plugins, MIT); the text is ours
and assumes no particular models.

## What gets installed
- `.claude/skills/arena/SKILL.md`: user-invoked as `/arena [n] <task>`.

## Install notes
None beyond the defaults.

## Interview
None.

## After install
`/arena 3 <task>` for a component, layout or module design where options
are cheap to compare. It costs about N times a single attempt, so it is
user-invoked only. It reports the base, the scores and each graft.
