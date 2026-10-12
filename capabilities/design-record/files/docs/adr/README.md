# Architecture decision records

One file per significant decision: `NNNN-short-title.md`, numbered in order.
Write one when a decision is hard to reverse, was contested, or will make a
future reader ask "why on earth did they…?"

ADRs are **immutable once accepted**. To change a decision, write a new ADR and
mark the old one `Superseded by [NNNN](…)`. Only the status line of the old one
changes. If the `/adr` command is installed, it does this for you.

## Template

```markdown
# NNNN. <Decision as a statement>

- **Status:** Proposed | Accepted | Superseded by [NNNN](…)
- **Date:** yyyy-mm-dd

## Context
## Options
## Decision
## Consequences
```

## Index

<!-- Keep in order. -->
| # | Decision | Status |
|---|---|---|
