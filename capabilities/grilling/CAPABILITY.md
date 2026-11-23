# /grilling: stress-test a plan

## Purpose
Matt Pocock's `grilling` skill, vendored from
[mattpocock/skills](https://github.com/mattpocock/skills) (MIT) at the commit
in `catalog.json` → `upstream.commit`. It interviews the user about a plan,
decision or idea in rounds: every question whose prerequisites are settled is
asked at once, each with a recommended answer, and facts are looked up rather
than asked. It ends when nothing is left silently assumed. Use it before
committing to a design, where `/plan-feature` would be premature.

## What gets installed
- `.claude/skills/grilling/SKILL.md`: user-invoked as `/grilling`, and
  model-invoked when the user asks to be grilled or to stress-test a plan.
- `.claude/skills/grilling/LICENSE`: upstream MIT license. Keep it.
- `.claude/skills/grilling/agents/openai.yaml`: upstream's display metadata
  for other agent tools. Claude Code ignores it; it ships so the vendored copy
  stays byte-identical to upstream.

## Install notes
- Don't edit the vendored files. Updates come by re-vendoring
  (CONTRIBUTING.md § Re-vendoring upstream content, `<name>` = `grilling`).
- **Existing equivalents:** a `grill`, `grill-me` or `grilling` skill already
  in `.claude/skills/` or enabled from a plugin. Offer to keep theirs.
- Add a section to `.claude/README.md`, wrapped in `<!-- seed:grilling -->`,
  saying the skill is vendored, from where, and at which commit.

## Interview
None.

## After install
Say "grill me on <plan>" or run `/grilling`. Answer each round; "yes"
accepts the recommended answer. Nothing is acted on until you confirm a
shared understanding.
