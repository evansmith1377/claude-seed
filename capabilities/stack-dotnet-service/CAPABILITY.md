# .NET services

## Purpose
ASP.NET Core services drift apart one choice at a time: the framework version, the test runner, how errors become status codes. This puts the defaults that have held up across several services in one CLAUDE.md section, each with its reason, so the next change follows them without anyone re-deciding.

## What gets installed
- `CLAUDE.md` (or `AGENTS.md`): inserted section `<!-- seed:stack-dotnet-service -->` with the stack's rules, each with its reason.

## Install notes
- **Drop bullets the repo can't use**, and record each under `adaptations`. A repo with no database drops the migrations bullet and the Testcontainers sentence. A repo that ships no container drops the images bullet.
- **Name what the repo actually uses** where a bullet is generic: DbUp or EF Core migrations, the error middleware's class name, and the secret store. Name it by symbol, never by path and line.
- **A framework that is out of support** (see the .NET support policy) goes into the after-install summary as a recommended next step. Don't bump it during seeding.
- **Existing equivalent:** a CLAUDE.md that already states these rules, often in more detail (SQL conventions, error tables). Skip the bullets it covers, or skip the capability. Never install a second copy of a rule.
- Put the section after the repo's own facts (commands, layout, rules) and before the house-style working agreements, so repo-specific rules come first.

## Interview
None.

## After install
CLAUDE.md is loaded at session start. The rules apply from the next session.
Edit the section freely. On update, your edits are shown as drift and kept
unless you choose otherwise.
