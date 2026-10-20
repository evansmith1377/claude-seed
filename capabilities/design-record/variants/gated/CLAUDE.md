<!-- seed:design-record -->
## Design record

`docs/PLAN.md` is how this project is built and **why**. Its section numbers are
stable and cited from code comments (`see PLAN §4.2`). Read the cited section
before changing code that cites it. When a change alters the design, update
PLAN.md in the same commit. Never renumber sections.

**Design comes first.** Feature work starts only once its design is recorded
and approved. Open questions in a design are the user's to answer, not
decisions to make while implementing. If code and the design disagree, stop
and raise it instead of silently picking one.

Decisions that are hard to reverse, or were contested, get an ADR in
`docs/adr/`. Accepted ADRs are immutable: to change one, write a new ADR that
supersedes it.
<!-- /seed:design-record -->
