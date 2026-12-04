# Unattended Windows automation

## Purpose
A scheduled tool fails differently from an app someone is watching. A guess persists, a half-run repeats, and a delete with a wide pattern destroys things quietly. These are the rules several such tools converged on.

## What gets installed
- `CLAUDE.md` (or `AGENTS.md`): inserted section `<!-- seed:stack-windows-automation -->` with the stack's rules, each with its reason.

## Install notes
- Drop the local-web-UI bullet if the tool has no UI, and the dry-run bullet if it never writes. Record both under `adaptations`.
- Name the attention signal the tool actually uses (email, toast, a file in a named folder) in the first bullet.
- **Existing equivalent:** "Rules this code depends on" sections often already say most of this. Skip the bullets they cover.
- Put the section after the repo's own facts (commands, layout, rules) and before the house-style working agreements, so repo-specific rules come first.

## Interview
None.

## After install
CLAUDE.md is loaded at session start. The rules apply from the next session.
Edit the section freely. On update, your edits are shown as drift and kept
unless you choose otherwise.
