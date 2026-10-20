# Secrets guard (PreToolUse hook)

## Purpose
`permissions.deny` on `Read(.env*)` stops Claude's file tools from loading
secrets, but not the shell: `cat .env`, `grep KEY api.env` or `git show
HEAD:.env` still print them into the conversation, and from there into
transcripts and summaries. This hook refuses shell commands that name a secret
file and explains how the user can run one themselves. It's a guard against
accidents, not a security boundary. The README says what is.

## What gets installed
- `.claude/hooks/guard-secrets.sh`: the hook. Pure bash (no jq, grep or sed), so it runs in Git Bash on Windows.
- `.claude/settings.json`: merged. Registers it under `PreToolUse` for the `Bash` and `PowerShell` tools.
- `.claude/README.md`: inserted section explaining what it blocks and why.

## Install notes
- **Repo-specific secret files.** From the survey, list secret files the
  built-in patterns miss: files named in `.gitignore` next to secrets, or
  files the target's CLAUDE.md says never to read. Common ones are
  `appsettings.Development.json` holding connection strings, `secrets.json`,
  `secrets.toml`, `credentials.json`, and an `.npmrc` with an auth token. Add
  each as one ERE line in the hook's `deny=( )` list, anchored to the token
  (`'(^|/)appsettings\.Development\.json$'`). Record it under `adaptations`.
  Don't add files that are routinely read and hold no secrets.
- **The runtime's env object.** `allow=( )` already passes `process.env.X`
  and `import.meta.env.X`. If the target's code uses another runtime's
  (`Deno.env`, `Bun.env`, a framework's `ctx.env`), add it there, so greps
  over source aren't refused.
- **Files that match but aren't secret.** `deploy.env`, say, holding only image
  tags. Add each to `allow=( )` anchored to the token, and record it under
  `adaptations`. A file passed as `--env-file` is already allowed.
- If the target's docs or skills tell the agent to print a file the hook
  blocks, such as a local `.env` it is supposed to inspect, ask the user before
  installing.
- Extra `deny` lines turn off the hook's fast path, so each costs a little on
  every shell call. Add only real secret files.

## Interview
None.

## After install
Takes effect in the next session. To check it, ask Claude to `cat .env` in a
repo that has one. It should refuse and suggest `! cat .env`.
