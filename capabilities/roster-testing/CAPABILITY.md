# Testing roster

## Purpose
A test engineer for unit and integration tests, an e2e engineer for critical
journeys, and an exploratory QA agent that hunts edge cases and writes
reproducible bug reports.

## What gets installed
- `.claude/agents/test-engineer.md`: uses `{{TEST_COMMAND}}`.
- `.claude/agents/e2e-test-engineer.md`
- `.claude/agents/qa-explorer.md`: read-only. Reports bugs and doesn't fix them.

Members: `test-engineer`, `e2e-test-engineer`, `qa-explorer`.

## Install notes
- `{{TEST_COMMAND}}`: the command that runs the test suite (from `package.json`
  scripts, CI, a Makefile, and so on). If the target has no tests yet, rewrite
  the sentence to "Find out how tests are run (or should be); if there is no
  suite, propose a framework before adding one."
- Offer `e2e-test-engineer` only when the target has a UI or an HTTP API.

## Interview
None. Member selection and the placeholder cover it.

## After install
Restart the session. `/panel test` (if installed) runs the roster on the current
diff. It asks first whether to write tests or only propose cases.
