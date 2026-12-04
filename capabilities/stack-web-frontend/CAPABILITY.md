# Web front end

## Purpose
Front-end code has the most churn and the most guidance that goes stale. This section keeps the durable rules: platform features over libraries, a CSP that stays honest, accessibility as part of done, and no third-party requests at runtime.

## What gets installed
- `CLAUDE.md` (or `AGENTS.md`): inserted section `<!-- seed:stack-web-frontend -->` with the stack's rules, each with its reason.

## Install notes
- If the repo has no CSP yet, keep the bullet and suggest adding one in the after-install summary. If it deliberately allows a runtime third party (analytics in production, say), name it in that bullet and record the exception under `adaptations`.
- Use the repo's browser-support statement if it has one (an NFR, a `browserslist`) in place of "Baseline Widely available".
- If modern-web-guidance isn't installed, offer it alongside. The first bullet relies on it.
- **Existing equivalent:** a CLAUDE.md or AGENTS.md with front-end rules. Skip the bullets it covers.
- Put the section after the repo's own facts (commands, layout, rules) and before the house-style working agreements, so repo-specific rules come first.

## Interview
None.

## After install
CLAUDE.md is loaded at session start. The rules apply from the next session.
Edit the section freely. On update, your edits are shown as drift and kept
unless you choose otherwise.
