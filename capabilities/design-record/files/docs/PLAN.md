# {{PROJECT_NAME}}: design record

This document is **how {{PROJECT_NAME}} is built and why**. The README says what
it does. This says how it's built and why. It is a living document: when the
design changes, this changes in the same commit.

**Section numbers are stable.** Code comments cite them (`// see PLAN §4.2`), so
never renumber. Retire a section by replacing its body with *Retired: see
§n* and add new sections at the end of their parent.

For point-in-time decisions with alternatives worth preserving, write an ADR in
[`adr/`](adr/) and link it from the relevant section here.

---

## 1. Goals and non-goals

### 1.1 Goals
<!-- What this must do well, in priority order. -->

### 1.2 Non-goals
<!-- What it deliberately does not do, and why. This saves more arguments than anything else here. -->

## 2. Architecture

### 2.1 Overview
<!-- Components, how they talk, where state lives. A small diagram helps. -->

### 2.2 Data model
<!-- Core entities, invariants, where they're enforced. -->

## 3. Key flows
<!-- The few paths that matter most, step by step, with the files that implement them. -->

## 4. Cross-cutting concerns

### 4.1 Errors and failure handling
### 4.2 Security
### 4.3 Performance and limits
### 4.4 Testing strategy

## 5. Operations
<!-- Build, release, deploy, configuration, observability. -->

## 6. Open questions
<!-- Known unknowns. Move answered ones into the right section (or an ADR). -->
