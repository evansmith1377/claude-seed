# Google modern web guidance (plugin)

## Purpose
The same GoogleChrome skill as `modern-web-guidance`, enabled as a plugin from
the official Claude marketplace instead of vendored into the repo. Everyone who
trusts the repo gets it, it updates upstream without a re-vendor, and the repo
carries no copy of the guides. Choose this unless the repo must work offline,
since the vendored copy is the one that does.

## What gets installed
- `.claude/settings.json`: merged. Adds `modern-web-guidance@claude-plugins-official` to `enabledPlugins`.

## Install notes
- **Pick one.** This conflicts with the vendored `modern-web-guidance`. Offer
  both in the Skills question with the trade-off: *plugin (Recommended)*;
  *vendored, for offline-first repos*.
- **Already installed another way?** If the survey finds the skill vendored
  in `.claude/skills/modern-web-guidance/`, listed in a `skills-lock.json`, or
  enabled from another marketplace (`modern-web-guidance@googlechrome`), say
  so. Offer to replace that copy with this one rather than adding a second.
  Removing a vendored copy deletes files, so it needs its own yes in the plan.
- **Browser support policy.** As with the vendored capability, make sure
  CLAUDE.md states it, for example `**Browser Support:** Baseline 2024`, and
  that newer features are used only as progressive enhancement.
- The official marketplace needs no `extraKnownMarketplaces` entry.

## Interview
- **Browser support policy?** Only ask if the survey found none. Options:
  *Baseline Widely available, with fallbacks per the guides (Recommended)*;
  *Baseline Newly available, feature-detected*; *A specific browser list*.
  Record the answer in CLAUDE.md.

## After install
Claude Code offers to install the plugin when the repo is next opened and its
settings are trusted. Run `/plugin` to confirm it is enabled.
