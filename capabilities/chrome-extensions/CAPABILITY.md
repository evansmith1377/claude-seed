# Chrome extensions (MV3)

## Purpose
GoogleChrome's `chrome-extensions` skill: Manifest V3 architecture, the
`chrome.*` APIs, service-worker lifecycle, content scripts, side panel,
declarativeNetRequest, and Chrome Web Store publishing (permission
justifications, privacy policy, review rejections).

Vendored from [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance)
(Apache-2.0) at the commit in `catalog.json` → `upstream.commit`.

## What gets installed
- `.claude/skills/chrome-extensions/SKILL.md`
- `.claude/skills/chrome-extensions/references/`
- `.claude/skills/chrome-extensions/LICENSE`

## Install notes
- **Existing equivalent:** the `modern-web-guidance` plugin
  (`modern-web-guidance@claude-plugins-official` or `@googlechrome`) already
  ships this skill as `modern-web-guidance:chrome-extensions`. If that plugin
  is enabled, or chosen in this seed, skip this capability and record why in
  `skipped`.
- Otherwise copy verbatim. Don't adapt vendored files. The lock's claude-seed
  commit identifies the upstream one (its `catalog.json` `upstream.commit`).
  Recommend `modern-web-guidance` alongside it, since extension UIs are web
  UIs.

## Interview
None.

## After install
The skill triggers on its own for extension work.
