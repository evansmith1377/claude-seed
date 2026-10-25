# Planning roster

## Purpose
Gives the repo a product manager and a software architect, so vague asks become
scoped requirements and designs with real trade-offs *before* code is written.
Both report. Neither edits.

## What gets installed
- `.claude/agents/product-manager.md`: problem, users, scope and non-scope, acceptance criteria, open questions.
- `.claude/agents/software-architect.md`: maps the existing system, compares at least two approaches, recommends one, specifies interfaces and build order.

Members: `product-manager`, `software-architect`.

## Install notes
None beyond the defaults. The architect's `docs/PLAN.md` and ADR mention is an
example; it finds the real design record itself, so leave it unchanged, which
also keeps a copy eligible for plugin delivery.

## Interview
None.

## After install
Restart the session so the agents load. The main agent will route to them on
planning-shaped requests. Users can also ask directly ("have the architect look
at this") or use `/panel plan <feature>` if `panel` is installed.
