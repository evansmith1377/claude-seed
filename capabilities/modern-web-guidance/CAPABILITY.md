# Google modern web guidance

## Purpose
GoogleChrome's `modern-web-guidance` skill: a searchable index of current web
platform best practices (HTML, CSS, client JS, forms, accessibility,
performance, View Transitions, Baseline status and fallbacks). Training data
lags the platform. This skill keeps front-end work on current, native patterns
instead of 2019-era workarounds and needless libraries.

Vendored from [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance)
(Apache-2.0) at the commit in `catalog.json` → `upstream.commit`.

## What gets installed
- `.claude/skills/modern-web-guidance/SKILL.md`: search and retrieve through `npx modern-web-guidance`.
- `.claude/skills/modern-web-guidance/guides/`: the guides themselves, readable offline.
- `.claude/skills/modern-web-guidance/LICENSE`: upstream Apache-2.0 license. Keep it.

## Install notes
- Copy the directory verbatim. **Don't adapt vendored files.**
- On Windows targets, the skill already tells the agent to use `npx.cmd`.
- If the target has a stated browser-support policy (in its README, a
  browserslist config, or CLAUDE.md), make sure CLAUDE.md states it in a form
  the skill's "Custom Policies" section understands, for example
  `**Browser Support:** Baseline 2024`.
- Add a short note to the target's `.claude/README.md` (create it if needed)
  saying the skill is vendored, from where, and at which commit.

## Interview
- **Browser support policy?** Only ask if the survey found none. Options:
  *Baseline Widely available, with fallbacks per the guides (Recommended)*;
  *Baseline Newly available, feature-detected*; *A specific browser list*.
  Record the answer in CLAUDE.md.

## After install
The skill triggers on its own for HTML, CSS, and client-JS tasks. The first
`npx` call needs network access. After that, `npx --offline` works.
