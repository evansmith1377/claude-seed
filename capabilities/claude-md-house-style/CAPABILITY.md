# CLAUDE.md house style

## Purpose
A CLAUDE.md section of working agreements that hold in any repo: what "done"
means, scope control, fitting the codebase, comment discipline, tests, git
etiquette, and what to do when blocked. Each rule carries its reason, so it
survives edge cases.

## What gets installed
- `CLAUDE.md` (or `AGENTS.md`): the section between `<!-- seed:claude-md-house-style -->` markers.

## Install notes
- `{{CHECK_COMMAND}}`: see SEEDING.md § Placeholders. If the target has no
  checks at all, rewrite the first sentence to "A change is done when the build and
  tests pass and you have checked the behavior you changed."
- **This section is not a CLAUDE.md on its own.** If the target has no
  CLAUDE.md or AGENTS.md, write a real one first from your survey. Cover what
  the project is (two sentences), the commands (build, test, lint, run, with
  exact invocations), the architecture (main directories and how they relate),
  and conventions you observed. Insert this section after those. Keep that file
  factual and short. Don't pad it with generic advice, since this section
  already covers that.
- If the target's CLAUDE.md already states a conflicting rule (for example, it
  commits straight to main), keep theirs, drop the conflicting paragraph from
  ours, and mention it.

## Interview
None.

## After install
CLAUDE.md is loaded at session start. Edit the section freely. On update, your
edits are detected and you'll be asked before anything changes.
