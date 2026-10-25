# Design record & ADRs

## Purpose
A two-part convention for keeping the "why" alongside the code.
`docs/PLAN.md` is the living design: how the project is built and why, with
**stable section numbers** that code comments cite. `docs/adr/` holds
immutable, point-in-time decision records.

## What gets installed
- `docs/PLAN.md`: skeleton with numbered sections. Uses `{{PROJECT_NAME}}`.
- `docs/adr/README.md`: the convention, a template, and an index.
- `CLAUDE.md` (or `AGENTS.md`): inserted section telling agents to read cited sections and keep PLAN.md current.
- Variant `gated`: the same section plus a "Design comes first" paragraph (no feature work before its design is approved; code/design disagreements are raised, not resolved silently).

## Install notes
- `{{PROJECT_NAME}}`: from the README title or the package name.
- If the target already has a design doc or ADRs elsewhere, **don't install the
  skeletons.** Install only the CLAUDE.md section, rewritten to point at the
  existing locations, and record that under `adaptations`.
- Lock `docs/PLAN.md` and `docs/adr/README.md` under `generated`, not `files`:
  they are the project's from the moment they're written, so an update must
  never offer upstream wording over them.

## Interview
- **Gate feature work on an approved design?** Options: *No, record decisions
  as they're made (Recommended)*; *Yes, nothing is built before its design is
  approved*, which is the `gated` variant. Recommend *Yes* for greenfield
  projects being built from a spec.
- **Pre-fill PLAN.md from the codebase?** Options: *Yes, sections 1 to 3 from
  what the code shows (Recommended)*; *No, leave the skeleton*. When filling,
  write only what the code actually shows and leave the rest as the template
  comments.

## After install
Pairs well with `/adr` from the workflow prompts.
