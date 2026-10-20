# SessionStart hook (.NET, web sessions)

## Purpose
In Claude Code on the web, installs the .NET SDK major the project builds with
and restores the solution when project files changed, so `dotnet build` and
`dotnet test` work from the first command. Optionally trusts the ASP.NET Core HTTPS dev certificate so apps
can call each other over https in the sandbox. It's a no-op on a developer's
machine, where `CLAUDE_CODE_REMOTE` is unset.

Two lessons are built in. The `dotnet-install.sh` CDN is blocked by the web
sandbox's proxy, so the SDK comes from Ubuntu's package. The dev cert is added
to `SSL_CERT_DIR` rather than replacing `SSL_CERT_FILE`, which holds the
proxy's CA bundle.

## What gets installed
- `.claude/hooks/session-start-dotnet.sh`: must be executable. Named so it sits beside `session-start-node`'s `session-start.sh` in a polyglot repo.
- `.claude/settings.json`: merged. Registers the hook under `SessionStart`.

## Install notes
- `{{DOTNET_MAJOR}}`: the SDK major, as a bare number (`10`). Take it from
  `global.json` `sdk.version`. If that's absent, take the highest
  `<TargetFramework>` (`net10.0` → `10`) among tracked files (`git ls-files`),
  since build output and stray copies lie. Ask only if they disagree.
- Skip this capability for Windows-only targets (`net*-windows`, WPF,
  WinForms): the web sandbox can't build them.
- `{{SOLUTION_PATH}}`: the `.sln`/`.slnx` CI builds, relative to the repo root.
  If CI restores a project instead, use that path.
- **HTTPS dev certificate block.** Keep it only if a project uses
  `Microsoft.NET.Sdk.Web` and one app calls another over https locally.
  Otherwise delete the block between its two marker comments and record that
  under `adaptations`.
- **Repo-specific setup** such as a database for migrations goes after the
  restore, as the target's own lines, and is recorded under `adaptations`.
  Keep it best effort unless the tests need it.
- Existing equivalent: a SessionStart hook that already sets up .NET.

## Interview
None.

## After install
It takes effect in the next web session. To exercise it on Linux, run
`CLAUDE_CODE_REMOTE=true CLAUDE_PROJECT_DIR=$PWD .claude/hooks/session-start-dotnet.sh`.
