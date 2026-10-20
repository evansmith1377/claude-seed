<!-- seed:docs-sync -->
## Docs move with the code

A change that adds or alters behavior updates the docs that describe it **in
the same change**. A behavior change without its docs is unfinished work, and a
reviewer should send it back. Refactors that change nothing observable are
exempt.

| If you change… | Update at least |
|---|---|
| {{DOCS_MAP}} |

- When you finish, grep the docs for every name your change invalidates (a
  renamed option, a removed flag, a new default) and fix each sentence that's
  now wrong.
- Refer to code by symbol (`OrderService.Refund`), not `file:line`. Line
  numbers rot silently, with no compile error or CI signal.
- Any user-visible change also gets a line under `## [Unreleased]` in
  `CHANGELOG.md`.
- If you notice docs that are already wrong while doing something else, fix
  them in the same PR. Drift compounds.
<!-- /seed:docs-sync -->
