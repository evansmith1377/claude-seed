# /panel: convene a roster

## Purpose
One command that runs a stage's roster agents in parallel on a target, then
verifies, de-duplicates, and ranks their output into a single result with a
verdict. This is what makes several rosters more useful than one generalist.

## What gets installed
- `.claude/skills/panel/SKILL.md`: user-invoked as `/panel <plan|design|review|test|lenses> [target]`.

## Install notes
The skill discovers agents at run time, copied into `.claude/agents/` or from
a plugin (`roster-review:code-reviewer`), so it works with
any subset of the rosters, including agents added later. If the user chose no
rosters, don't install it. Say why.

## Interview
None.

## After install
`/panel review` before a PR, `/panel design` on UI work, `/panel plan <feature>`
to scope something new, `/panel test` after implementing, and `/panel lenses`
to run every `lens-*` agent from roster-lenses.
