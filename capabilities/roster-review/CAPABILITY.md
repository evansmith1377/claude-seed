# Review roster

## Purpose
Four read-only reviewers, each with one lens: correctness, security,
performance, and maintainability. Each verifies its findings before reporting
and ranks them. Together they catch more than one generalist reviewer, and
`/panel review` merges them into one list.

## What gets installed
- `.claude/agents/code-reviewer.md`
- `.claude/agents/security-reviewer.md`
- `.claude/agents/performance-reviewer.md`
- `.claude/agents/maintainability-reviewer.md`

Members: `code-reviewer`, `security-reviewer`, `performance-reviewer`, `maintainability-reviewer`.

## Install notes
None beyond the defaults. The reviewers need no repo-specific commands:
`code-reviewer` finds the diff itself, and `/panel review` hands the diff to
all four.

## Interview
None.

## After install
Restart the session. Ask for "a security review of this branch," or run
`/panel review` (if installed) for all four in parallel.
