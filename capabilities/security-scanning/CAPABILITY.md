# Security scanning

## Purpose
Security checks on every PR that stay inside each tool's licence and the
repo's GitHub plan. CodeQL and dependency review skip themselves where they
aren't allowed, which includes user-owned private repos. A gitleaks secret
scan runs on any repo, and so does a package audit for Node and .NET repos
(other stacks get none).

## What gets installed
- `.github/workflows/codeql.yml`: CodeQL (`security-extended`) behind a licence gate job, uploading to code scanning. Member `codeql`.
- `.github/workflows/dependency-review.yml`: fails a PR that adds a vulnerable dependency. Member `dependency-review`.
- `.github/workflows/secret-scan.yml`: gitleaks over each PR's new commits and each push to the default branch (the whole history on a manual run, or when the previous tip is gone after a force-push), from the checksum-verified binary. Member `secret-scan`.
- `.github/workflows/audit-npm.yml`: `npm audit --omit=dev`. Member `npm-audit`.
- `.github/workflows/audit-nuget.yml`: vulnerable direct and transitive NuGet packages. Uses `{{DOTNET_MAJOR}}` and `{{SOLUTION_PATH}}`. Member `nuget-audit`.

## Install notes
- **Audits follow the survey.** Keep `npm-audit` for a `package.json` and
  `nuget-audit` for a `*.sln`/`*.slnx`/`*.csproj`. Prune any with no matching
  stack. For a repo with neither, say that no audit is installed.
- **npm-audit follows the committed lockfile.** Set `paths` to it and pick
  the command:

  | Lockfile | Command |
  |---|---|
  | `package-lock.json` | as shipped |
  | `pnpm-lock.yaml` | `corepack enable`, then `pnpm audit --prod --audit-level moderate` |
  | Yarn Berry `yarn.lock` | `corepack enable`, then `yarn npm audit --environment production --severity moderate` |
  | Yarn 1 `yarn.lock` | `yarn audit --groups dependencies --level moderate` |

  corepack needs a `packageManager` field in `package.json`, so offer to add
  one if it's missing. With no lockfile, skip `npm-audit` and say so, since
  there is nothing to audit. In a monorepo, add one step per lockfile with its
  own `working-directory`. Record the choice under `adaptations`.
- **`{{DOTNET_MAJOR}}`, `{{SOLUTION_PATH}}`**: derive them as
  `session-start-dotnet`'s Install notes say. A repo with no solution uses
  its project path. If `global.json` exists, replace `dotnet-version` with
  `global-json-file: global.json`. The audit needs SDK 7.0.200 or later (`--format
  json`; `.slnx` needs 9.0.200). For an older SDK, skip `nuget-audit` and say
  why.
- **CodeQL matrix.** After `actions`, add one `include` entry per language
  the survey finds:
  - `build-mode: none` works for `javascript-typescript`, `python`, `ruby`,
    `rust`, `csharp`, `c-cpp` and Java-only `java-kotlin`.
  - Use `autobuild` for `go` and for `java-kotlin` with Kotlin sources (with
    `none`, Kotlin is skipped), or `manual` with build steps between `init`
    and `analyze`.
  - `swift` needs `autobuild` or `manual` on a `macos-*` runner. Put it in
    its own job.

  C# `none` needs no build, so it runs on Linux even for a WPF app, but it
  misses code that source generators write. If that code matters, use
  `manual` with a build.
- **Install `codeql` and `dependency-review` whatever the visibility.** Each
  gates itself. If the repo is public and `gh repo view --json licenseInfo`
  shows no OSI licence, tell the user that CodeQL stays off until it has one.
  GitHub detects a single root `LICENSE`, so a dual licence (`MIT OR
  Apache-2.0`) reads as none. If the user confirms the code is OSI-licensed
  anyway, remove the gate job and its `needs`/`if`, and record that under
  `adaptations`. Never adapt
  CodeQL to run on private code with `upload: never`. The terms forbid using
  CodeQL on such code at all, whether or not results are uploaded.
- **Default setup.** Run `gh api repos/{owner}/{repo}/code-scanning/default-setup --jq .state`.
  If it prints `configured`, default setup is the existing equivalent, and
  code scanning rejects this workflow's uploads while it is on. Skip `codeql`,
  or tell the user to turn default setup off. Treat an API error (no access,
  or code scanning not available) as not configured.
- **Existing equivalents:** workflows using `github/codeql-action`,
  `actions/dependency-review-action`, gitleaks or trufflehog, or running an
  audit command. A `gitleaks/gitleaks-action` step in an organization repo
  that has no `GITLEAKS_LICENSE` secret is already broken, so offer to
  **replace** it, and likewise CodeQL with `upload: never` on a private repo.
- **Default branch.** If the default branch isn't `main`, change `main` in the
  `push` triggers.
- **Pins.** Only the `github-hygiene` `dependabot` member keeps the action
  pins current, so recommend it alongside this one.
- **Before the first run**, scan the history with `gitleaks git --redact .` if
  the binary is installed. Otherwise warn that the first CI run may fail on
  old commits. For each real finding, the secret must be rotated before its
  fingerprint goes in `.gitleaksignore`. `.gitleaksignore` and `.gitleaks.toml` are read from
  the PR being scanned, so a PR can silence its own finding. If the repo has
  CODEOWNERS, suggest adding both files to it.

## Interview
None.

## After install
Each workflow runs on its next trigger. CodeQL alerts appear under Security →
Code scanning. They block a merge only when a ruleset or branch protection
requires the check. A skipped CodeQL or dependency-review job is expected on
a private repo, and it doesn't count as a failure. An organization with GitHub
Code Security on a private repo turns both on with
`gh variable set CODE_SECURITY_LICENSED --body true`.
