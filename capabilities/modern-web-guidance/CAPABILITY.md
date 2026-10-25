# Google modern web guidance

## Purpose
GoogleChrome's `modern-web-guidance` skill: a searchable index of current web
platform best practices (HTML, CSS, client JS, forms, accessibility,
performance, View Transitions, Baseline status and fallbacks). Training data
lags the platform. This skill keeps front-end work on current, native patterns
instead of 2019-era workarounds and needless libraries.

It comes in two exclusive variants, which deliver the same skill differently:

- **`plugin`** enables it from the official Claude plugin marketplace.
  Everyone who trusts the repo gets it, it updates upstream without a
  re-vendor, and the repo carries no copy of the guides.
- **`vendored`** copies it into the repo from
  [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance)
  (Apache-2.0) at the commit in `catalog.json` → `upstream.commit`, so the
  guides can be read offline.

## What gets installed
- `plugin`: `.claude/settings.json`, merged. Adds `modern-web-guidance@claude-plugins-official` to `enabledPlugins`. The plugin also brings GoogleChrome's `chrome-extensions` skill (as `modern-web-guidance:chrome-extensions`).
- `vendored`:
  - `.claude/skills/modern-web-guidance/SKILL.md`: search and retrieve through `npx modern-web-guidance`.
  - `.claude/skills/modern-web-guidance/guides/`: the guides themselves, readable offline.
  - `.claude/skills/modern-web-guidance/LICENSE`: upstream Apache-2.0 license. Keep it.

## Install notes
- **Existing equivalents:** the skill vendored in
  `.claude/skills/modern-web-guidance/`, listed in a `skills-lock.json`, or
  enabled from another marketplace (`modern-web-guidance@googlechrome`). An
  existing copy also tells you which variant the repo already uses.
- `vendored`: copy the directory verbatim. **Don't adapt vendored files.** On
  Windows targets, the skill already tells the agent to use `npx.cmd`. Add a
  short note to the target's `.claude/README.md` (create it if needed) saying
  the skill is vendored, from where, and at which commit. Wrap it in
  `<!-- seed:modern-web-guidance -->` … `<!-- /seed:modern-web-guidance -->`
  and lock it like any inserted section, so a later switch to `plugin`
  removes exactly that note.
- `plugin`: the official marketplace needs no `extraKnownMarketplaces` entry.
- If the target has a stated browser-support policy (in its README, a
  browserslist config, or CLAUDE.md), make sure CLAUDE.md states it in a form
  the skill's "Custom Policies" section understands, for example
  `**Browser Support:** Baseline 2024`.

## Interview
- **Delivery?** *Plugin, tracks upstream unpinned (Recommended)*;
  *Vendored, pinned to a reviewed commit and works offline*. Recommend vendored
  instead when the project's premise is working offline, or when the repo is
  worked on from Claude Code on the web (cloud sessions don't install plugins
  that repo settings enable).
- **Browser support policy?** Only ask if the survey found none. Options:
  *Baseline Widely available, with fallbacks per the guides (Recommended)*;
  *Baseline Newly available, feature-detected*; *A specific browser list*.
  Record the answer in CLAUDE.md.

## After install
The skill triggers on its own for HTML, CSS, and client-JS tasks.

- `plugin`: Claude Code offers to install the plugin when the repo is next
  opened and its settings are trusted. Run `/plugin` to confirm it is enabled.
- `vendored`: the first `npx` call needs network access. After that,
  `npx --offline` works.

## Re-vendoring
Maintainers only; a seeding agent ignores this section. The vendored tree lives
in `variants/vendored/`, not `files/`. Follow CONTRIBUTING.md § *Re-vendoring
upstream content* with `<tree>` = `variants/vendored` and `<name>` =
`modern-web-guidance`. Leave `variants/plugin/` alone: it pins no version.
