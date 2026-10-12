# Design roster

## Purpose
Four design specialists for user-facing work: flows and states (UX), hierarchy
and tokens (visual), WCAG 2.2 AA (accessibility), and interface copy (content).
All four critique and specify. None of them edit code.

## What gets installed
- `.claude/agents/ux-designer.md`
- `.claude/agents/visual-designer.md`
- `.claude/agents/accessibility-specialist.md`
- `.claude/agents/content-designer.md`

Members: `ux-designer`, `visual-designer`, `accessibility-specialist`, `content-designer`.

## Install notes
These agents defer to the `modern-web-guidance` skill when it's present. If the
target has web UI and the user didn't choose `modern-web-guidance`, mention once
that the two work together.

For non-web UIs (desktop, mobile, CLI), keep the agents as they are. Their
principles hold, and the web-specific lines are conditional.

## Interview
None.

## After install
Restart the session so the agents load. `/panel design` (if installed) runs all
of them on the current UI diff.
