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
- Offer it and the vendored `modern-web-guidance` as one choice: *plugin
  (Recommended)*; *vendored, for offline-first repos*.
- **Existing equivalents:** the skill vendored in
  `.claude/skills/modern-web-guidance/`, listed in a `skills-lock.json`, or
  enabled from another marketplace (`modern-web-guidance@googlechrome`).
  Replacing a vendored copy deletes files, so it needs its own yes.
- The browser-support note in `modern-web-guidance`'s install notes applies
  here too.
- The official marketplace needs no `extraKnownMarketplaces` entry.

## Interview
- **Browser support policy?** As in `modern-web-guidance`.

## After install
Claude Code offers to install the plugin when the repo is next opened and its
settings are trusted. Run `/plugin` to confirm it is enabled.
