---
name: add-capability
description: Add a new capability (agent roster, skill, prompt pack, settings, hook, CLAUDE.md fragment or docs template) to claude-seed, or add a member to an existing one — scaffolding the directory, catalog entry and CAPABILITY.md, then validating. Use when working in this repo and asked to add or extend a capability.
argument-hint: <what to add>
---

# /add-capability

Request: `$ARGUMENTS`

Follow `CONTRIBUTING.md`. That file is the spec, and this skill is the
checklist.

1. **Check for overlap.** Read `catalog.json`. If an existing capability covers
   this, propose adding a **member** or a **variant** instead of a new id. Say
   which, and why.
2. **Settle the shape.** Decide the `kind`, `group`, `id` (kebab-case and
   permanent), members, variants, and placeholders. Reuse the placeholder names
   from CONTRIBUTING.md § 5 where the meaning matches. If any of these is
   unclear, ask in one round.
3. **Write the content.** Match the voice of the existing capabilities: concrete,
   reasoned, and no line that doesn't change behavior. Agents and skills get
   frontmatter per CONTRIBUTING.md § 6. Reviewers and advisers get read-only
   `tools:`.
4. **Write `CAPABILITY.md`.** Use the five required sections. The Interview
   section lists only what a survey of the target can't answer.
5. **Register it.** Add the `catalog.json` entry (or the member/variant), then
   run `node scripts/validate.mjs --catalog-md` and `node scripts/validate.mjs`
   until clean.
6. **Record it.** Add a `CHANGELOG.md` line under *Unreleased*, written for the
   agent that will update seeded repos.
7. **Report.** List the files created, what a seeding agent will now offer, and
   when. Don't commit unless asked.
