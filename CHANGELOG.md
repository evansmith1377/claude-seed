# Changelog

Written for the agent updating seeded repos (SEEDING.md § Updating). Entries
are grouped by capability. Within a group, lines that ask for something on
update come first.

## Unreleased

### Breaking

- **`modern-web-guidance-plugin` merged into `modern-web-guidance`.**
  `modern-web-guidance` now has two exclusive variants (`"variantMode":
  "one"`): `plugin` and `vendored`. Every destination path and file is
  byte-identical to before, so locked hashes stay valid and no file moves in
  the target. The lock changes, and so may the vendored README note (below).
  Apply this entry **before** comparing hashes or offering new capabilities
  (SEEDING.md § Updating, step 1):
  - `capabilities["modern-web-guidance-plugin"]` → rename the key to
    `modern-web-guidance` and set `"variant": "plugin"`. Keep `files`,
    `placeholders` and `adaptations` as they are, with `"members": null`.
    Then replace its coarse `#enabledPlugins` key. Its old hash covered the
    whole object, other plugins included, so don't compare against it. Drift
    means only that `enabledPlugins["modern-web-guidance@claude-plugins-official"]`
    is no longer `true`, and other entries are ignored. If it is still
    `true`, lock
    `#enabledPlugins:modern-web-guidance@claude-plugins-official` with the
    hash of `true` (SEEDING.md §6). If not, the user changed it: keep their
    value, lock the per-entry key with the hash of `true`, and step 2 shows
    it as their edit. Never touch the other entries. Don't offer the vendored
    variant.
  - `capabilities["modern-web-guidance"]` (the old vendored install) → set
    `"variant": "vendored"` and leave everything else. The README note in
    `.claude/README.md` ("vendored from … at …") is now written as a
    `<!-- seed:modern-web-guidance -->` … `<!-- /seed:modern-web-guidance -->`
    section. If the old unmarked note exists, offer to wrap it in those
    markers and lock it as an inserted section. Never add a second note. You may offer the
    `plugin` variant during this migration, as a variant switch (SEEDING.md
    § Switching an exclusive variant), and say it deletes the vendored copy.
    If the user declines, keep `vendored`. Once the lock's commit is past
    this entry it no longer applies, so the offer doesn't recur.
  - **Both entries are present** (hand-edited around the old conflict): ask
    which variant to keep, and treat the other as a variant-switch removal.
  - `skipped`: an entry for either old name becomes one entry under
    `modern-web-guidance`. If `modern-web-guidance` is installed, remove that
    `skipped` entry instead, since it only recorded the alternative the user
    didn't pick.

### Stacks (new group)

- **Offer the new stack profiles on update.** Six `claude-md` capabilities,
  each adding one marked CLAUDE.md section with best practices for its stack:
  `stack-dotnet-service`, `stack-dotnet-desktop`, `stack-node-ts`,
  `stack-web-frontend`, `stack-windows-automation` and `stack-homelab-deploy`.
  Offer the ones whose `recommendWhen` matches the repo. A repo can take
  several (an ASP.NET API with a React SPA on a homelab takes three). Skip any
  bullet an existing CLAUDE.md rule already covers.
- `stack-node-ts` and `stack-web-frontend` exclude Vercel products (Next.js,
  SWR, the AI SDK, v0, Vercel hosting) and Svelte/SvelteKit, with Turborepo
  as the one exception,
  and steer auth away from Auth.js and Better Auth. A repo already on one of
  them keeps the rule, gets a line naming it as legacy, and gets the
  migration raised in the after-install summary. It is never rewritten during
  seeding.

### SEEDING.md

- **claude-seed is public.** Fetching it is a plain `git clone`, with no `gh`
  login (§0, the `/seed` launcher and the README). Plugin delivery no longer
  needs read access to claude-seed, so the delivery question recommends copy
  only for repos used from web sessions. Nothing changes in seeded repos.
- **Exclusive variants.** A capability with `"variantMode": "one"` gets a
  single-select variant question, installs `files/` (if any) plus that one
  variant, and always locks `variant` as a name. Switching variants on update
  is a removal plus an install, and needs its own yes. A locked capability
  missing from the catalog is resolved through **Breaking**, never by
  deleting. Enabled plugins lock per plugin
  (`#enabledPlugins:<plugin>@<marketplace>`), so plugins the user adds later
  don't read as drift.
- **Adaptations.** The lock records each capability's `adaptations`, and
  updates re-apply them, so seed-time adaptations aren't silently
  overwritten. When updating a repo whose lock has no `adaptations`,
  reconstruct them from the diff between upstream and the target before
  overwriting.
- **Lock keys.** Settings ownership is per entry (`#hooks.<Event>:<script>`),
  so two hooks no longer collide. Rewrite a bare `#hooks` lock key from
  `session-start-node` as `#hooks.SessionStart:.claude/hooks/session-start.sh`.
  The exact lock-hash recipe for inserted sections and settings keys is
  spelled out.
- **Verify** names the blanket-runner forms (`npm run:*`, `npx:*`, `npm.cmd`,
  `node:*`, `node scripts/:*`, `Invoke-Pester:*` and the like). Check the
  merged `allow` against them on update too. It also checks for line-ending
  churn and runs each PreToolUse hook once.
- **Survey.** It runs `git check-ignore` on every destination, since a repo
  that ignores `/.claude/*` would otherwise silently lose the lock and
  agents. It reports tag-pinned actions and `0days` purges, and flags scripts
  whose names collide with package-manager commands (`pnpm up`).
- **Existing equivalents** get an explicit replace / merge / skip, and skips
  are recorded in the lock's `skipped` map.
- **Fragments.** A prose CLAUDE.md pointer to AGENTS.md can become
  `@AGENTS.md`. Blocks managed by other tools are left alone. Existing files
  keep their line endings.
- **Placeholders** have a real § Placeholders heading.
- **Procedure details.** A chosen capability's `requires` join the plan. A
  seed from another ref switches the cache back to `main` afterwards, and a
  maintainer can seed a scratch target from a local checkout (its lock
  can't be updated). Updates read the changelog with
  `git diff <lock.commit> HEAD -- CHANGELOG.md`. Removal has its own
  § Removing and asks about every `generated` file even when its hash
  matches. The plugin-switch check also covers `ship-check`.

### Plugin delivery

- **New.** `roster-planning`, `roster-design`, `roster-implementation`,
  `roster-review`, `roster-lenses` and `panel` can be enabled from this repo's
  `evansmith-seed` marketplace instead of copied (SEEDING.md § 4 Plugin
  delivery). Locks gain `"delivery"`; a missing one means `"copy"`. On
  update, offer the switch only for copies that are pristine, unadapted,
  complete, and in a repo not used from web sessions, where repo-enabled
  plugins don't load. Never switch without a yes. Plugin users get every
  later change to these six on `/plugin marketplace update`, not through
  this changelog.

### steward

- **New capability.** `.claude/skills/steward/SKILL.md`, which Claude Code
  sessions read from a PR's branch before acting on CI or review events: the
  pre-push check, whose failure it is, what always goes to the owner, and how
  to merge when asked. `/steward dependabot` brings Dependabot PRs to
  merge-ready in a safe order and never merges unasked. Offer it on update
  to repos on GitHub with CI; fill `FLAKE_POLICY` and `MERGE_METHOD` from the
  survey.

### prompts-workflow

- **triage's reproduce step names CLAUDE.md's run commands** beside
  `TEST_COMMAND`, so a bug the suite can't reach is reproduced through the
  app instead of by guesswork. Take it as an ordinary update; re-apply any
  recorded triage adaptation. A repo that rewrote this line by hand (one
  seeded with no test suite, say) gets the diff to merge: keep its
  repo-specific steps and add the CLAUDE.md pointer.
- **New members `catchup`, `reflect` and `correct`.** Offer them on update as
  new members (none replaces an existing file). `correct` uses
  `CHECK_COMMAND`: fill it from the lock's existing value.

### arena

- **New capability.** `/arena [n] <task>` runs N parallel attempts in
  worktrees, scores them against a rubric, and grafts the best into one
  result. Offer it to repos with UI or design-heavy work. Also a plugin.

### grilling

- **New capability, vendored** from mattpocock/skills (MIT) at `abeeaf9`.
  `/grilling` stress-tests a plan in rounds of questions with recommended
  answers. Offer it on update; skip where a grill skill already exists.

### permissions-baseline

- **Writes into `.git` prompt.** Seeded repos get this on `/seed update`.
  `cp`, `mv`, `ln` and `tee` are allowed, so `cp x.sh .git/hooks/pre-commit`
  ran unprompted, and the next allowed `git commit` ran it: arbitrary code
  through allowed commands. `.git/config` can name programs too
  (`core.hooksPath`, `core.fsmonitor`). New Bash asks: `cp`, `mv` and `ln`
  each with `*.git/*`, `*.git` and `*.git *` (copying into `.git` itself,
  `cp -t .git`), plus `tee *.git/*` and `sort *.git/*` (`sort -o`). New
  `Edit(/**/.git/**)` and `Edit(/**/.git)` asks cover the Edit and Write
  tools, which `acceptEdits` otherwise lets write a hook directly. These
  are tool-independent, so they bind on Windows as well. Reading `.git` with
  `cp`/`mv` (`cp -r .git backup`) prompts as a side effect; `.gitignore`,
  `.gitattributes` and `.github/` don't. A glob that spells `.git`
  (`.gi?`) or a shell redirect still gets past, as the README says. On
  update, add the 13 asks and re-hash `#permissions`.
  `scripts/git-rules.mjs` gained the cases and `EDIT_MUST_ASK`.
- **Force pushes, `sed`/`awk`, `find -fprint` and cross-repo `gh pr` now
  prompt.** Seeded repos get this on `/seed update`. A security review found
  these ran unprompted:
  - **Force push (both tools).** New asks `git push -f*`, `git push * -f*`,
    `git push *--f*` (`--force`, `--force-with-lease`, `--force-if-includes`,
    `--follow-tags`), `git push * +*` (`+refspec`), `git push *refs/tags*`,
    and `git push -d*`/`git push * -d*` (short `--delete`, also missed).
    Feature-branch force pushes were allowed on purpose before; they ask now,
    because the reflog that makes local rewrites safe doesn't cover commits
    dropped from the remote, and a bare `git push -f` on `main` names no
    branch. Ordinary pushes (`git push -u origin fix-flaky-test`) still run.
    A combined flag (`-uf`) still gets past, as the README says.
  - **`sed` and `awk` are no longer allowed, and stay unlisted, not `ask`.**
    Their program is code, and the dangerous part is a character inside it
    (awk `| "cmd"`, `getline`, `>`; sed's `e` command, `/e` and `w` flags).
    Asks can't catch that without catching every use, and no rule can tell a
    read-only form from the rest, so there is no read-only form to allow.
    `ask` would prompt in auto mode too, and ask beats allow. Unlisted, they
    prompt in default mode and are the classifier's call in auto mode, like
    `node -e`. The `awk *system*` ask goes, since nothing is left for it to
    puncture.
  - **`find` keeps its allow, with complete asks.** Its dangerous forms are
    named primaries a rule can see: `find * -exec*`/`-ok*` become
    `find *-exec*`/`*-ok*` (`find -exec …` with no path got through; `-execdir`
    and `-okdir` already prompted), and `find *-fprint*` and `find *-fls*`
    are new. Also new, same class: `rg *--pre*` and `sort *--co*`
    (`--compress-program`), which run a program.
  - **`docker logs` and `docker inspect` are no longer allowed** (unlisted).
    They read any container on the machine, including another project's env
    secrets; `--format` shapes aren't safe either (`{{json .Config.Env}}`).
    `docker compose logs`/`ps`, scoped to this project, stay allowed.
  - **`gh pr create`/`comment`/`edit` stay allowed, but `--repo`/`-R` asks
    (both tools).** On this repo they are how the task ends, and `git push`
    already reaches the same repo, so an ask would cost a prompt per task and
    close nothing. `--repo` posts to any repository, a stranger's included.
    In the PowerShell tool, which ignores case, `gh pr create -r <reviewer>`
    prompts too.

  On update: remove `Bash(sed:*)`, `Bash(awk:*)`, `Bash(docker logs:*)`,
  `Bash(docker inspect:*)` and the `Bash(awk *system*)` ask; replace the two
  `find * -exec*`/`-ok*` asks; add the 17 new asks (13 for `powershell-tool`)
  and re-hash `#permissions`. If the target allowed `sed`, `awk` or
  `docker logs` itself, keep its entry and say so. If a target workflow
  relies on force-pushing feature branches, say that it now prompts. The
  README section is rewritten to match. `scripts/git-rules.mjs` gained the
  push and `gh --repo` cases and `SHELL_MUST_PROMPT`/`SHELL_MUST_ALLOW`, and
  `blanket-runner.mjs` flags `awk:*` and `sed:*`.
- **Every recursive `rm` and every `find -delete` prompts again.** The
  targeted asks only matched a path written straight after the flag, so
  `rm -rf "$HOME"`, `rm -rf src/../../x`, `rm -rf $(pwd)`, `rm -rf .g*`
  and `find . -delete` ran without a prompt, and each narrower fix leaked
  another way. The asks are now `rm -*r*`, `rm -*R*`, `rm * -*r*`,
  `rm * -*R*` and `find *-delete*`. `rm -rf dist` prompts again; deleting
  single files (`rm -f a.txt`) still doesn't. On update, replace the 23
  targeted `Bash(rm …)` and `Bash(find … -delete*)` asks with the 5
  shipped ones and re-hash `#permissions`; keep any `rm` or `find` rules
  the target added itself. The README's delete bullet is rewritten to
  match.
- **Delete asks no longer depend on where the flag sits.** The targeted
  recursive-`rm` asks from the "Fewer forced prompts" change only matched a
  flag written straight after `rm`, so `rm ~/x -rf`, `rm -vrf /` and
  `rm -f -r /etc` ran without a prompt. The five `rm -r*`/`-fr*` target
  groups become `rm -*r*`, the `-R*`/`-fR*` ones become `rm -*R*`, and
  `rm * -*r*`, `rm * -*R*` and `rm * --recursive*` make any trailing
  recursive flag prompt. `rm -rf dist` still runs. On update, replace the
  25 targeted `Bash(rm …)` asks with the 18 shipped ones and re-hash
  `#permissions`; keep any `rm` rules the target added itself. The README
  sentence that said a combined flag gets past an ask now names only
  `git rebase -ix`. `scripts/git-rules.mjs` gained `DELETE_MUST_PROMPT` and
  `DELETE_MUST_ALLOW`, which validate.mjs runs against the base rules.
- **`autoCompactWindow` is now `400000`.** On update, change `450000` to
  `400000` and re-hash `.claude/settings.json#autoCompactWindow`; a target
  that set its own value keeps it. The README's "Auto-compact window" part
  moves to the end of the section, after the paragraph that refers back to
  "that line", and says 400K.
- **Sets `autoCompactWindow: 450000`** (now 400000, above). Sessions compact at 450K tokens
  instead of the window Claude Code picks for the model (the default on 1M
  models runs much longer before compacting). On update, add the key and lock
  it as `.claude/settings.json#autoCompactWindow`. If the target already sets
  `autoCompactWindow`, keep its value and say so. The README section gains a
  short "Auto-compact window" part explaining the choice.
- **Fewer forced prompts: `ask` keeps only what must always prompt.** An `ask`
  prompts even in auto mode; an unlisted command prompts in default mode and is
  the classifier's call in auto mode. These asks are removed, so they become
  unlisted (still prompting in default mode, never allowed): `curl`, `wget`,
  `ssh`, `scp`, `gh api`, `xargs`; node `npm install --save`/`--save-dev`/`-D`,
  `npm uninstall`, `node -e`/`-p`/`--eval`, `npx -y`; python `python -c`,
  `python3 -c`, `uv add`/`remove`; dotnet `dotnet run`/`add`/`remove`/`publish`,
  `dotnet tool install`; powershell `Invoke-WebRequest`/`Invoke-RestMethod`,
  `Start-Process`, `Invoke-Expression`, `Invoke-Command`,
  `Install-Module`/`Install-PSResource`, `pwsh`/`powershell -Command`/`-c` (the
  `-EncodedCommand` asks stay). Recursive deletes now prompt only when they
  reach outside the project: `rm -r`/`-R`/`-fr`/`-fR`/`--recursive` and
  `find -delete` on an absolute path, `~`, `$HOME`, `..` or `.git` (and the
  PowerShell `Remove-Item -Recurse` equivalents, drive roots and UNC paths
  included), so `rm -rf dist` no longer prompts. Kept: the default-branch,
  tag, release, merge, workflow and publish asks, git to a URL, `git clean`,
  `find -exec`/`-ok`, awk `system()`, and the git `--output`/`--upload-pack`/
  `rebase -x` family (invariant 12). **When updating, remove these entries from
  the target's `ask` if they're ours** (the capability's `settings.json` at the
  lock's commit shows which were), add the new narrow delete asks, and keep any
  the user added. The README section *Where the line is* is rewritten to match.
- **Relaxed for mostly autonomous work.** The base now sets
  `"defaultMode": "acceptEdits"` and allows, unprompted: file commands
  (`rm`, `rm -f`, `mv`, `cp`, `find`, `sed`, `awk`, `touch`, `ln`, `chmod`,
  `jq`…); all local git, including `git reset`/`rebase`/`merge`,
  `git branch -D`, `git switch -C`, `git checkout -f` and `git stash drop`
  (the reflog undoes them); `git push` and `git pull` to named remotes;
  `gh pr create`/`edit`/`comment`/`ready`/`checkout`; more `gh` reads;
  read-only `docker ps`/`logs`/`inspect`; and `WebSearch`. Still asking:
  pushes naming `main`/`master`, `--tags`, `--mirror`, remote branch
  deletes, pushes or pulls to a URL, `git tag`, `git clean`, `gh pr merge`,
  `gh release create`/`edit`/`delete`/`upload`, `gh workflow run`,
  `gh api`, network tools, interpreters, `xargs`, recursive `rm`,
  `find -exec`/`-delete`, awk `system()`, `git rebase --exec` and new
  dependencies. Other `docker` commands now prompt as unlisted rather than
  by an `ask`. Stack packs: `powershell` allows `Remove-Item`/`Move-Item`/
  `Copy-Item` except `-Recurse`; `python` allows `uv sync` with flags,
  `pip install -r requirements.txt`/`requirements-dev.txt` and
  `pip install -e .` (other installs prompt); `node` adds `npm audit`;
  `dotnet` adds `dotnet tool restore` and `dotnet outdated`.
  **When updating, remove from `ask` every entry this capability added that
  is no longer in its `ask` list** (`Bash(...)` and the `powershell-tool`
  mirror; `Bash(git push:*)`, `Bash(rm:*)`, `Bash(docker:*)`,
  `Bash(gh release:*)` and the git force-form asks among them), or it keeps
  overriding the new `allow`, since ask beats allow. The capability's
  `settings.json` at the lock's commit shows which entries were ours. Keep
  any the user added. Add `defaultMode` only if the target doesn't set one.
  If the default branch isn't `main`/`master`, add its push ask, and
  recommend branch protection if it has none (CAPABILITY.md, *Default
  branch*). Show the new allow/ask delta in the plan, since this is a
  deliberate loosening.
- **node: removed `Bash(node scripts/:*)`**, which ran any file under
  `scripts/`, including one written a moment ago. When updating, add one
  exact entry per script the target's checks run
  (`Bash(node scripts/check-links.mjs:*)`) and record them under
  `adaptations`.
- **node: removed the blanket `npm run:*`.** It let any script, including
  ones that start Docker or deploy, skip the prompts its commands get. When
  updating, add a per-script entry (`Bash(pnpm run typecheck:*)`) for each
  script the target's checks use. `validate.mjs` rejects blanket runners in
  shipped packs.
- **Base and `powershell-tool`: git gaps closed, and the secret denies
  widened.** No allow is removed.
  - **15 new git `ask` rules**, mirrored as `PowerShell(...)` when
    `powershell-tool` is installed. `git *--output*` and `git *--upl*` stop
    `git log --output=<file>` (a file write) and
    `git fetch --upload-pack=<cmd>` (a command) under the `git log`/`git fetch`
    allows. `git fetch *:**` asks when a fetch names a URL or a refspec,
    which can send data to any host or move a branch. Copy it as written.
    `git fetch origin` stays allowed.
    `git branch * -D*`, `git branch *--forc*`, `git checkout * -f*`,
    `git switch *--f*` and the rest make a force form prompt after the
    branch name too (`git branch old -D`).
  - **How to merge them:** add them as new `ask` entries. If the target
    allows one of these forms on purpose, keep its choice and list it in
    the plan. Tell the user that a commit message mentioning `--output` or
    `--upl` now prompts.
  - **`deny` adds** `*.p12`, `*.pfx` and the SSH private keys `id_rsa`,
    `id_ecdsa`, `id_ed25519` and `id_dsa`, by exact name. These are the key
    files `guard-secrets` also refuses. Its other names (`.netrc`,
    `.git-credentials`, `*.tfvars`…) are not in `deny`. `Read(/**/*.env)`
    was listed twice. If the target has both copies from us, drop one.
- **Root-relative deny patterns at any depth.** `deny` covers `.env` and
  `.env.*` at any depth as `/**/.env`, so per-app env files in monorepos are
  covered and the rules hold when a session starts in a subfolder. When
  updating, replace any `./**/` forms. `Read(/**/*.env)` covers
  `api.env`-style files too.
- **Repos seeded from an earlier commit of this release** (the lock's commit
  falls between the `powershell` variant and the `powershell-tool` one):
  - Replace `PowerShell(Invoke-Pester:*)` and
    `PowerShell(Invoke-ScriptAnalyzer:*)` with the exact forms below. If the
    user added or kept a prefix rule, it is their choice: list it and leave it.
  - If `adaptations` shows a hand-made `PowerShell(...)` mirror of the git
    rules, switch to `powershell-tool` and drop that adaptation line, keeping
    any extra entries the user added.
  - If `env.CLAUDE_CODE_USE_POWERSHELL_TOOL` is set, the lock has no key for
    it, and `adaptations` says the seed set it, lock
    `#env:CLAUDE_CODE_USE_POWERSHELL_TOOL` with the hash of `"1"` so removal
    takes it out. Otherwise it is the user's: leave it unlocked.
- **New `powershell` variant.** It allows Pester and ScriptAnalyzer in exact
  forms only (`Invoke-Pester`, `Invoke-Pester -CI`, `Invoke-Pester -Output
  Detailed`, `Invoke-ScriptAnalyzer -Path . -Recurse`), since their
  parameters take inline code or load any module. It asks for deletes, web
  cmdlets, `Start-Process`, module install/publish and interpreters
  (`pwsh -Command`, `Invoke-Expression`). Offer it to repos with Pester tests
  or ScriptAnalyzer settings, and allow each `.ps1` and the CI's own Pester
  call by exact name. The README's interpreter rule names `pwsh -Command`
  and notes that `Bash` rules don't bind the PowerShell tool.
- **New `powershell-tool` variant:** the base git/gh `allow` and `ask` rules
  as `PowerShell(...)`, since `Bash(...)` rules don't bind the PowerShell
  tool. Offer it with `powershell` and to targets worked on from Windows.
  Under it, `git switch -c` and `git checkout -b` prompt, because PowerShell
  rules ignore case; say so in the plan.
- **More git force forms ask:** `git branch -D`/`-f`/`--force`/`-M`/`-C`/
  `--delete --force`/`--move --force`/`--copy --force`, `git checkout
  -B`/`-f`/`--force`, `git switch -C`/`--force-create`/`-f`/`--force`/
  `--discard-changes`, `git stash drop` and `clear`. Prefix rules can't catch
  every flag spelling; the README says so, grouping the forms by what they
  risk (orphaned commits vs. discarded work).
- **README corrections.** It no longer claims the `.env*` deny keeps secrets
  out of context: it binds the file tools, not the shell. It says the sandbox
  enforces the `Read(...)` denies, and points at `guard-secrets` and
  `sandbox.filesystem.denyRead`. The `.env.example` note
  says deny beats allow, so re-open it by narrowing the deny.

### guard-secrets

- `compound_re` in the hook writes `${NL}` with braces, because analyzers
  such as CodeFactor read `$NL[` as an array expansion. Behavior is unchanged.
- **Security fix: take this update.** The secrets guard reads more here-doc
  shapes correctly: a comment inside an
  open substitution, a group or compound command piped on, and several
  here-docs on one line now keep the body for scanning. A few harmless commands
  of those shapes may now be blocked.
- **Security fix: take this update.** Seeded repos receive it on `/seed
  update`. Three more shapes got a here-doc body naming a secret past the
  hook. (1) A receiver that reads stdin as paths or opens the files the body
  names: `git hash-object --stdin-paths`, `--pathspec-from-file=-`, `patch`,
  `git apply`, `git am`. A body is now dropped only for exact text shapes:
  `cat`/`tee` with no options (`tee -a` is fine), `git commit`/`tag`/`notes`
  with `-F -` or `--file=-`, and `gh pr`/`issue`/`release` with `--body-file -`,
  `-F -` or `--notes-file -`, `gh api --input -`, `gh gist create -`. (2) A
  pipeline continued after the terminator (`cat <<EOF |` … `EOF` then `sh`
  on the next line), or a `|` past the first 500 characters of the `<<EOF`
  line. The whole line is read now, and one ending in `|`, `|&` or `&&` keeps
  its body. (3) A separator that only looks like one, faking a `cat`
  receiver: inside quotes (`bash 'x; cat' <<EOF`), inside `${ }`, after a `#`
  comment, or a subshell bracket (`(bash; cat ) <<EOF`). Those keep the body.
  `patch <<EOF` and a here-doc after a quoted `;`, `|` or `&` (`gh pr create
  --title "a; b" --body-file -`) may now prompt where they didn't. The README
  note is reworded to match. Merge the new hook body around a repo's own
  `deny=( )`/`allow=( )` lists.
- **Security fix: take this update.** Two more shapes read a secret
  unblocked: a read-write redirect (`cat <> .env`, `cat 0<>.env`), which the
  hook took for a write, and `echo`/`printf` text piped to a program
  (`echo .env | xargs cat`). `<>` targets are now checked, and `echo`/`printf`
  arguments are exempt only when the command has no pipe (`||` doesn't
  count). The README note lists both. Repos with their own `deny`/`allow`
  blocks keep them: splice them into the new hook.
- **Security fix: take this update.** Three more shapes hid a read inside a
  here-doc: a backslash in the delimiter (`<<E\OF`), a command after `<<EOF`
  on the same line (`cat <<'EOF'; cat .env`), and an unclosed `$(` whose
  output becomes a file name (`cat $(cat <<EOF`, `git commit -F "$(…`). When
  the command has any backslash, the body is now kept and checked. The rest of
  the `<<EOF` line is checked as commands. An open `$(` drops its body only
  when it is the value of a message flag: `-m`/`--message` for `git`, and
  `-b`/`--body`, `-t`/`--title`, `-n`/`--notes` for `gh` (git's `-t` is
  `--template`, which reads a file). A here-doc in a command
  that has a backslash anywhere may now prompt where it didn't before.
- **Security fix: take this update.** Three shapes got past the hook after
  the false-block change above, and each printed a secret: a command on the
  line after `echo` or `printf` (`echo hi` then `cat .env` on the next line),
  a process substitution (`echo >(cat .env)`), and a here-doc whose body
  runs (`cat <<EOF | bash`, `source /dev/stdin <<EOF`, `awk -f - <<EOF`). A
  newline now ends a command (a backslash before it still continues the
  line), `>(`/`<(` count as a read, the `echo`/`printf` exemption needs a real
  `;` before it rather than a line break, and a here-doc body is dropped only
  when every program that receives it (`cmd <<EOF | next`, or the command
  around an unclosed `$(`) is `cat`, `tee`, `patch`, or a `git` or `gh`
  subcommand that reads stdin as text (`git commit`, `git tag`, `gh pr`; `git -C`
  and `-c` are skipped). Inside a substitution that's still open (`$(`,
  backtick, `<(`, `>(`), the here-doc must sit directly inside the last one; a
  closed one earlier (`cd "$(git rev-parse --show-toplevel)" &&`) doesn't
  count. A body with an unquoted delimiter that holds `$(` or a backtick is
  scanned too, since bash runs it: `git commit -F - <<EOF` around `$(cat .env)`
  put the secret in the commit message. Quote the delimiter (`<<'EOF'`) for text
  that mentions a secret file. Only substitutions of plain words (`$(git
  rev-parse --show-toplevel)`) count as closed, so a quoted `)`, a `)` inside
  `${ }` or a comment, or `case` can't fake a close, and the delimiter is read as
  the whole word (`<<END-NOTES`, `<<'E'OF`). A delimiter it can't follow
  (`<<$'EOF'`, `<<E\OF`), or a here-doc with no terminator, keeps its body
  scanned. The README note is reworded to match. Merge the new
  hook body around a repo's own `deny=( )`/`allow=( )` lists.
- **New.** A PreToolUse hook on the Bash and PowerShell tools. It refuses
  shell commands naming a secret file (`cat .env`, `grep KEY api.env`,
  `git show HEAD:.env`, keys, certificates, credentials files), which
  `permissions.deny` on Read can't stop. Offer it to every repo with
  `permissions-baseline`.
- **Fewer false blocks: naming a file isn't always reading it.** Three shapes
  now pass: redirection targets (`echo 'X=1' >> .env`), `echo`/`printf`
  arguments (`echo .env >> .gitignore`), and here-doc bodies sent to a
  non-interpreter (a commit message, `cat > notes.md <<'EOF'`). Command
  substitutions, input redirects (`< .env`), what runs after a here-doc, and
  bodies fed to a shell or interpreter (`bash <<EOF`, `python3 - <<PY`) are
  still scanned. The README note is rewritten to match. Repos that extended
  `deny=( )`/`allow=( )` keep their lists: merge the new hook body around them.

### session-start-node

- **Re-apply the pnpm/yarn/bun adaptation to both install calls.** The hook
  skips the install when `package.json`, the lockfile and the Node version
  are unchanged (a stamp in `node_modules`), and retries a failed install
  once.
- The hook command path is quoted (repos under paths with spaces), and
  re-runs no longer append duplicate lines to `CLAUDE_ENV_FILE`. Install
  notes give the lockfile-strict install for pnpm, yarn and bun. Only a
  SessionStart hook that already sets up Node counts as an existing
  equivalent; others sit beside it.

### session-start-dotnet

- **New.** The .NET counterpart of `session-start-node` for web sessions. It
  installs the SDK major through apt, since the dotnet-install CDN is
  blocked, then restores the solution and asserts the SDK. Optional dev-cert
  trust is included. It is named `session-start-dotnet.sh`, so it sits beside
  the Node hook. Offer it to .NET repos that build on Linux (not WPF or
  WinForms).

### github-hygiene

- **Heavy CI is off by default.** `workflow-conventions` adds a rule: jobs
  that cost real minutes (tests, builds, e2e, image builds, CodeQL, audits,
  the Claude PR review) run only when the repository variable `RUN_HEAVY_CI`
  is `true`, or on a manual `workflow_dispatch` run. On update, offer the
  new fragment with the Interview question, and if the user keeps heavy CI
  off, gate the target's own heavy jobs as the install notes describe. List
  them in the plan. Never gate deploy or release workflows. A required check
  stays satisfied, since GitHub counts a skipped job as passed.
- **`artifact-ttl-purge.yml` sets `timeout-minutes: 10`**, so the workflow
  follows the rule its own CLAUDE.md section states. If the target already
  set one, keep its value.
- **New member `repo-settings`:** `.github/repo-settings.json` with delete
  head branches on merge, squash-only merges titled and described by the PR,
  auto-merge and the "Update branch" button, for the user to apply with
  `gh api --method PATCH`. When updating, offer it as a new member: read the
  live settings, show only the keys that differ, and skip it if none do. Keep
  a repo's merge-commit or rebase method if its history uses one. Set
  `allow_auto_merge` to `false` when the default branch has no ruleset or
  branch protection; GitHub ignores it there anyway.
- **`workflow-conventions` adds a rule on Actions minutes.** It asks for job
  `timeout-minutes`, PR-only `concurrency` cancellation, default-branch-only
  `push` triggers, and `paths` filters on expensive jobs that aren't required
  checks. On update, offer the new fragment. Existing workflows aren't changed
  by it; mention any that break the rule.
- **`dependabot` groups everything.** On update, check the target's
  `.github/dependabot.yml`: every entry should have a `security-updates`
  group (`applies-to: security-updates`), package ecosystems an
  `<ecosystem>-major` group beside the minor/patch ones, and Docker or
  Actions entries a catch-all group. Add whatever is missing, and keep
  existing groups and `ignore` rules. Security updates and majors used to
  arrive as one PR per package.
- **New**, five members: an artifact purge (7-day TTL, SHA-pinned,
  `actions: write` only on its job) that replaces any `0days` purge, grouped
  Dependabot, a PR template, CLAUDE.md rules for editing workflows (SHA pins,
  least-privilege tokens, releasing by dispatch rather than tag push), and
  `ruleset`, `.github/rulesets/default-branch.json`. The ruleset allows squash
  only, requires resolved threads and a required check, and blocks force
  pushes and deletion; the user applies it with `gh api`. Offer the
  capability to every GitHub repo, and recommend it wherever a `0days` purge
  exists. On update, offer `ruleset` but don't install it by default, and run
  its Install notes checks first. `workflow-conventions` has a bullet about
  the required job; drop it when `ruleset` isn't installed.
- **workflow-conventions wording:** the release rule's reason now covers
  both cases (a tag pushed with the user's credentials releases behind an
  ordinary `git push` prompt that doesn't say it releases; one pushed with
  `GITHUB_TOKEN` starts nothing) instead of claiming any token starts
  nothing. The rule itself is unchanged; take it as an
  ordinary update.

### security-scanning

- **New file in member `secret-scan`: `.gitleaks.toml`.** gitleaks'
  `generic-api-key` rule flags `'MLKEM768-X25519'` (a WebCrypto algorithm
  name) in the vendored `modern-web-guidance` skill, so a repo seeded with
  both failed its first secret scan. The file keeps gitleaks' default rules
  and allowlists only that exact string, wherever it appears. Offer it to
  every repo with `secret-scan`; it is harmless without the skill. If the
  repo already has a `.gitleaks.toml`, merge the entry in (Install notes). If
  it has a `.gitleaksignore` entry for this finding, offer to remove it. If
  it allowlists this finding by `paths` (with or without `condition =
  "AND"`), replace that entry with the shipped one: a path skips every file
  under it, so a real key there would pass.
- **`secret-scan.yml` header comment:** ignore a rotated secret by its
  fingerprint without the commit SHA, which survives a squash merge; put a
  false positive in `.gitleaks.toml`. Comment only, nothing runs differently.
- **`audit-npm.yml`, `audit-nuget.yml` and `codeql.yml` run only when
  `RUN_HEAVY_CI` is `true`, or on a manual run** (github-hygiene's heavy-CI
  rule). Take the new `if:` on update, keeping the target's other edits. The
  secret scan and dependency review are unchanged.
- **Every job sets `timeout-minutes`**, as github-hygiene's rule asks: 10
  for `audit-npm`, `audit-nuget`, `secret-scan` and `dependency-review`, 5 for
  CodeQL's `gate` job and 60 for `analyze`. A hung job otherwise burns up to
  six hours of Actions minutes. If the target already set a timeout on a job,
  keep its value.
- **Action pins refreshed.** `github/codeql-action` v4.38.3 → v4.39.5,
  `actions/dependency-review-action` v5.0.0 → v5.0.1, `actions/setup-dotnet`
  v6.0.0 → v6.1.0, each by full SHA. If Dependabot already bumped a pin in
  the target, the file shows as edited: keep whichever version is newer.
- **New member `security-settings`:** `.github/security-settings.json`
  (secret scanning and push protection) plus commands for Dependabot alerts,
  Dependabot security updates and private vulnerability reporting, for the
  user to apply. When updating, offer it as a new member, trimmed to what the
  repo's plan and visibility offer and to what is still off. A user-owned
  private repo gets only the Dependabot commands, not the file.
- **New.** CodeQL, dependency review, a gitleaks scan of new commits on PRs
  and the default branch (the whole history on a manual run), and npm or
  NuGet audits (members `npm-audit`, `nuget-audit`). CodeQL and dependency
  review skip themselves on private repos without GitHub Code Security. CodeQL also skips on public
  repos with no OSI licence that GitHub can detect. Offer this as a
  **replace** to any repo that runs CodeQL with `upload: never` while
  private, which CodeQL's terms don't allow. Gitleaks runs as the
  MIT-licensed binary, so organization repos need no `GITLEAKS_LICENSE`.
  `secret-scan.yml`'s header comment now describes what it scans; nothing
  else in it changed.

### claude-github-action

- **`claude.yml` checks out full history (`fetch-depth: 0`).** With the
  default one-commit checkout, `@claude` on a PR couldn't run
  `git diff origin/<base>...HEAD` ("no merge base") once the base branch had
  moved, and fell back to the PR description. Take the new `with:` block on
  update; if the target already sets a `fetch-depth`, replace it with `0`
  unless the user chose it deliberately (a bounded depth breaks the diff
  again on older PRs). `claude-code-review.yml` is unchanged: the review
  plugin reads the diff with `gh pr diff`, not local git.
- **`claude-code-review.yml` runs only when `RUN_HEAVY_CI` is `true`**
  (github-hygiene's heavy-CI rule), since each review bills the Claude
  account. `@claude review this PR` still reviews one PR on demand. Take the
  new `if:` line on update.
- **Action pin refreshed.** `anthropics/claude-code-action` v1.0.261 →
  v1.0.292 in `claude.yml` and `claude-code-review.yml`. If Dependabot already
  bumped it in the target, keep whichever version is newer.
- **New.** Two workflows: `claude.yml` (`@claude` mentions) and
  `claude-code-review.yml` (one code-review-plugin pass per ready PR). Every
  action is SHA-pinned (the review plugin itself tracks anthropics/claude-code,
  which the input can't pin), the `GITHUB_TOKEN` is read-only since the
  Claude GitHub App does the writing, and bots are refused unless listed.
  Where a repo has the tag-pinned files `/install-github-app` writes, offer
  **replace** and carry over their customizations.

### modern-web-guidance and chrome-extensions

- **Re-vendored at upstream `2b4aa13` (skill-version 2026_11_16).** Both vendored
  skills move from `a972868`: updated guides plus new ones (forms: slider, switch;
  js; pwa: install-web-app; security: client-side encryption, digital signatures,
  quick sign-ins, external subresources; ui-atoms: icons). The old copy's CLI
  warned on every search that the skill was out of date. On update, replace the
  vendored directories wholesale; don't merge file by file.
- **The plugin variant also ships `chrome-extensions`.** On update, if a
  repo has both the `modern-web-guidance` plugin and a vendored
  `chrome-extensions`, offer removing the vendored copy (two copies load).
  New seeds skip `chrome-extensions` in that case, and recommend the
  vendored variant for repos worked on from the web, where repo-enabled
  plugins don't load.
- **`modern-web-guidance-plugin`** was added and then merged in this
  release. See **Breaking**.

### docs-sync

- **`docs-check.yml` sets `timeout-minutes: 15`.** A hung run otherwise
  burns up to six hours of Actions minutes. Two seeded repos had already
  added exactly this line; for them the file now matches again.
- **New standalone docs sites use Zensical, not MkDocs.** The CLAUDE.md
  section gains a bullet saying so. It also says an existing MkDocs site can
  move, since Zensical reads `mkdocs.yml`, but only on request and after
  comparing the built site. On update, offer the new bullet as a change to
  the section. If the target deliberately uses another generator (Sphinx,
  Docusaurus), offer to drop it and record that under `adaptations`. If it
  has an MkDocs site, mention the move as an option. Don't migrate it.
- **No reminder on Dependabot PRs.** `docs-check.yml` skips PRs opened by
  `dependabot[bot]`: a version bump never needs a docs change, and the comment
  was noise. Take the new `if:` on update; the rest of the workflow is unchanged.
- **New.** A "docs move with the code" rule with a where-to-update table
  built from the repo, plus an optional PR reminder workflow that warns and
  never fails. Offer it to repos with docs beyond a README and no docs rule
  of their own.

### design-record

- **Lock `docs/PLAN.md` and `docs/adr/README.md` under `generated`.** They
  are the project's once written. When updating, move those two keys from
  the lock's `files` to `generated`, and never offer upstream skeleton
  wording over them.
- **New `gated` variant** adding a "Design comes first" paragraph. Offer it
  on update; the default section is unchanged.

### claude-md-house-style

- New "Raise risks before the PR, not in it" section.
- Never loosen a security control to make something work.
- Name tests for behavior, and look for the existing test file first.
- `{{CHECK_COMMAND}}` (here and in prompts-workflow) is defined once in
  SEEDING.md § Placeholders: one aggregate command, proposing a `check`
  script if there is none.

### prompts-workflow

- **triage's description is quoted.** Unquoted, YAML read the ` #` in
  `issue #>` as a comment and cut the description short at "or issue".
  Wording unchanged; take it as an ordinary update.
- **ship-check** uses the built-in `/code-review` (and `/security-review`
  where relevant) when the session has them, and names CI gating steps it
  didn't run.

### Rosters, panel and roster-lenses

- **Quoted descriptions in `software-architect` and `add-lens`.** Both held
  an unquoted `: `, which a YAML parser reads as a nested mapping, so the file
  fails to parse. Wording unchanged; take them as ordinary updates.
- **`add-lens` writes quoted descriptions.** Its template produced
  `description: <Lens> review: …`, the same nested-mapping break. **When
  updating,** double-quote the `description` of every `lens-*.md` the repo's
  `generated` map lists (and any lens added since), changing nothing else, and
  record the new hashes under `generated`.
- **Plugin-name lookup.** `panel`, `plan-feature`, `ship-check` and
  `add-lens` find agents whether copied or from a plugin
  (`roster-review:code-reviewer`). Safe to take for every repo.
- **panel** has a new `lenses` stage, which seats every `lens-*` agent and
  keeps every verdict.
- **New: `roster-lenses`.** `/add-lens` writes read-only domain-expert and
  persona reviewers that return approve / approve-with-changes / block,
  recorded under `generated` in the lock. Offer it to repos whose docs name
  personas, domain experts or hard invariants.
- **Read-only reviewers say so.** `security-reviewer`,
  `performance-reviewer`, `maintainability-reviewer` and
  `accessibility-specialist` now say not to modify files.
  `visual-designer`'s description no longer says it writes code "if asked"
  (it has no write tools). `platform-engineer` pins every remote `uses:` by
  full SHA, first-party actions included. `software-architect` also looks in
  `docs/plans/`. Wording only; take them as ordinary updates.

### Maintainers (claude-seed only; nothing to do on update)

- **`validate.mjs` rejects an unquoted description holding `: ` or ` #`**
  in agents and skills (invariant 4), since YAML misreads both.
- **`/drift-sweep`** (claude-seed's own `.claude/skills/`, never seeded). Per
  seeded repo it reports a lock behind main, locally edited seeded files,
  tag-pinned actions, workflows without top-level `permissions:` and stale
  Claude model IDs. It can run as a weekly scheduled task.
- **`validate.mjs`** rejects near-miss placeholders (`{{testCommand}}`,
  `{{ TEST_COMMAND }}`), so a misspelt one can't reach targets unfilled.

### `/seed` launcher (user-level, not in seeded repos)

- **Tell the user to re-run `bootstrap/install.sh` or `install.ps1`.** The
  launcher now checks the cache for local changes, switches it back to
  `main` before pulling (undoing a seed from another ref), and runs each
  command on its own line, so it also works in Windows PowerShell 5.1.

### Initial catalog

- 13 capabilities: 5 rosters + /panel, modern-web-guidance and
  chrome-extensions vendored at a972868, workflow prompts, permission
  baseline, session-start-node, CLAUDE.md house style, design record.
