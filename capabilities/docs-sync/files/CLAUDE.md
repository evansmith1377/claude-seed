<!-- seed:docs-sync -->
## Docs move with the code

A change that adds or alters behavior updates the docs that describe it **in
the same change**, or the change is unfinished. Refactors that change nothing
observable are exempt.

| If you change… | Update at least |
|---|---|
| Anything user-visible | `README.md`, `CHANGELOG.md` |

- When you finish, grep the docs for every name your change invalidates (a
  renamed option, a removed flag, a new default) and fix each sentence that's
  now wrong.
- Refer to code by symbol (`OrderService.Refund`), not `file:line`. Line
  numbers rot silently, with no compile error or CI signal.
- Any user-visible change also gets a line under `## [Unreleased]` in
  `CHANGELOG.md`.
- If you notice docs that are already wrong while doing something else, fix
  them in the same PR. Drift compounds.
- A new standalone docs site uses [Zensical](https://zensical.org)
  (`zensical.toml`), not MkDocs. It comes from the Material for MkDocs team,
  who now develop it instead. An existing MkDocs site can move to it, because
  Zensical reads `mkdocs.yml`, but suggest the move rather than making it
  unasked, and compare the built site first: some options (`hooks`,
  `exclude_docs`) aren't supported yet.
<!-- /seed:docs-sync -->
