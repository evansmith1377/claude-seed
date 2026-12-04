# Windows desktop (.NET)

## Purpose
Desktop apps have failure modes that services don't. An updater wipes state stored beside the executable. A runner image bump changes a release built from the same commit. A blocked UI thread looks like a crash. This section records the defaults that prevent them.

## What gets installed
- `CLAUDE.md` (or `AGENTS.md`): inserted section `<!-- seed:stack-dotnet-desktop -->` with the stack's rules, each with its reason.

## Install notes
- Drop bullets for tooling the repo doesn't use (an updater, signing, SBOMs) and record them under `adaptations`. Keep the rest.
- If the app stores state beside the executable today, keep the bullet. Raise the move as a follow-up, because it needs a one-time migration of existing users' files.
- **Existing equivalent:** an AGENTS.md or CLAUDE.md that already documents these rules for the app. Skip the bullets it covers.
- Put the section after the repo's own facts (commands, layout, rules) and before the house-style working agreements, so repo-specific rules come first.

## Interview
None.

## After install
CLAUDE.md is loaded at session start. The rules apply from the next session.
Edit the section freely. On update, your edits are shown as drift and kept
unless you choose otherwise.
