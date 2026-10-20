# Lens roster

## Purpose
Repos with a real domain keep hand-building a second roster on top of the
generic one: domain experts (a running coach, a payments engineer), personas
(a phone-only user, a returning beginner), and owners of hard invariants
(tenant isolation). Each judges a change from its own point of view and returns
a verdict with evidence. This ships `/add-lens`, which writes one such
read-only agent from the repo's own sources of truth, plus a `/panel lenses`
stage that convenes them all.

## What gets installed
- `.claude/skills/add-lens/`: `/add-lens <who>` writes `.claude/agents/lens-<slug>.md`.
- At seed time, one `.claude/agents/lens-<slug>.md` per lens the user names (generated, not copied).

## Install notes
- **Generate the starting lenses during the seed.** Survey for the domain
  (spec and PRD docs, persona docs, stated invariants, PR checklists), then
  propose three to six lenses in the interview. Run the `/add-lens` procedure
  for each one chosen. Generated agents aren't in `files/`, so record them in
  the lock under `generated` with their hashes. Updates then treat them as
  the user's own files.
- Don't propose a lens that duplicates an installed generic reviewer (security,
  accessibility). Propose the domain-specific angle instead
  (`tenant-isolation`, not `security`).
- Pairs with `panel`. If `panel` is installed or chosen, its `lenses` stage
  seats every `lens-*` agent.

## Interview
- **Which lenses should the repo start with?** Ask with `multiSelect`. The
  options are the three or four strongest from the survey, such as *Running
  coach (plan rules)*, *Persona: new runner* and *Sports medicine (safety
  warnings)*. "Other" covers the rest.

## After install
Restart the session so the agents load. Run `/panel lenses` on a diff, or ask
for one by name ("have the running-coach lens review this"). Add more with
`/add-lens`.
