# Seeding a repository

This is the procedure an agent follows when a user, working in some **target
repository**, points it at claude-seed. It is written for that agent. Read all of
it before your first write; the steps are short, and the order matters.

The goal is a target repo that has exactly the capabilities its owner chose,
adapted to that repo's real commands and conventions, with a lock file that makes
the next update safe. Not everything in the catalog, not unadapted templates,
and nothing the user did not see before it was written.

## Vocabulary

| Term | Meaning |
|---|---|
| **source** | This repository, `evansmith1377/claude-seed`, at a specific commit. |
| **target** | The repository being seeded: the session's working directory. |
| **capability** | One installable unit: a directory under `capabilities/<id>/` plus its entry in `catalog.json`. |
| **member** | One prunable part of a capability, such as a single agent in a roster or a single prompt in a prompt pack. |
| **variant** | An alternate set of files picked by what the target is, such as the Node or .NET permission pack. Layered by default: any number, each on top of `files/`. **Exclusive** when the catalog entry has `"variantMode": "one"`: exactly one is installed. |
| **lock** | `.claude/seed.lock.json` in the target. Records what was installed, from which commit, and the hash of every file written. |

## 0. Get the source

Prefer a local clone that is up to date with `main`:

```sh
# First time
gh repo clone evansmith1377/claude-seed ~/.claude/seed-cache/claude-seed
# Every time after
git -C ~/.claude/seed-cache/claude-seed pull --ff-only
```

The repo is private, so `gh` must be authenticated as an account with access. If
`gh` is missing or unauthenticated, stop and tell the user. Suggest `! gh auth
login`. Do not try to scrape the repo some other way.

If the user names a branch or commit of claude-seed to seed from, check it out
in the cache (`git -C <source> switch --detach <ref>`) and say so, and switch
the cache back with `git -C <source> switch main` when you're done, or the next
pull fails. If they name a local checkout instead (a maintainer testing a
change), use it as `<source>` as it is, and only for a scratch target: its
lock can't be updated, because the commit it records (local, uncommitted, or
dropped by a squash merge) won't exist where an update diffs from. Otherwise use `main`. Record
`git -C <source> rev-parse HEAD`. It goes in the lock.

From here on, `<source>` means that clone and **never** the target. Do not write
into `<source>` during a seeding session.

## 1. Survey the target

Before asking anything, learn enough about the target to make good
recommendations and to fill placeholders without asking. Read, don't guess:

- **Existing agent config.** Check `CLAUDE.md`, `AGENTS.md`, `.claude/` (agents,
  skills, commands, hooks, `settings.json`) and `.claude/seed.lock.json`. **If the
  lock exists, this is an update, so go to [Updating](#updating) instead.**
- **Stack.** Look at manifest files (`package.json`, `*.csproj`/`*.sln`,
  `pyproject.toml`, `go.mod`, `Cargo.toml`, and so on), lockfiles, and runtime
  pins (`.nvmrc`, `global.json`, `.python-version`).
- **Front end.** Is there HTML, CSS, or client-side JS? Is there a
  `manifest.json` with `manifest_version: 3`? Is there a framework?
- **Real commands.** Find the build, test, lint, format, and typecheck commands
  from scripts, Makefiles, and CI workflows. CI is the most reliable source,
  because it is what actually gates merges. Note any script whose name is also
  a package-manager command (`pnpm up` is pnpm's update, not a script called
  `up`), and tell the user rather than documenting around it.
- **Docs conventions.** Is there a `docs/`, ADRs, or a design record?
- **GitHub.** List `.github/workflows/`, `dependabot.yml` and PR templates.
  Note actions pinned by tag instead of SHA, workflows with no
  `permissions:`, and artifact purges with `expire-in: 0days`. Report them;
  fixing them is the user's call.
- **Skills already present another way.** A skill can arrive vendored in
  `.claude/skills/`, through a `skills-lock.json`, or as a plugin in
  `enabledPlugins`. Don't install a second copy of one the repo already has.
  Only the repo's own files count: a plugin in the user's personal settings
  doesn't reach teammates or web sessions.
- **Web sessions.** Is the repo worked on in Claude Code on the web? Signs:
  a `session-start-*` hook, a SessionStart hook that checks
  `CLAUDE_CODE_REMOTE` or installs a toolchain, or the user says so. Cloud sessions don't install plugins a repo's settings
  enable, which decides delivery (§4 Plugin delivery).
- **Platform.** Note the OS from the environment. Hook scripts need executable
  bits, which Windows checkouts do not track on their own.
- **Ignored destinations.** Run `git check-ignore -v` on every path you might
  write (`.claude/agents/`, `.claude/README.md`, `.claude/seed.lock.json`,
  `.github/…`). Repos often ignore `/.claude/*` with a few exceptions. An
  ignored file never reaches the next clone or a web session, and an ignored
  lock makes every later update look like a fresh seed. The plan must either
  add `.gitignore` exceptions (shown as an edit) or say plainly which files
  will stay local.

Then read `<source>/catalog.json`. For each capability, decide **recommend**,
**offer**, or **skip** from its `recommendWhen` text and what you found. Do not
offer a capability that is plainly irrelevant. `chrome-extensions` for a .NET
API is noise, and noise makes the real choices harder to see. Capabilities that
list each other in `conflicts` are alternatives: offer them as one choice, never
install both. A chosen capability's `requires` join the plan; say so, and if the
user declines one, drop the capability that needs it.

## 2. Interview

Open with a short survey summary, three to six lines: what the repo is, its
stack, its commands, and what agent config already exists. That way the user can
correct a wrong read before it shapes everything else.

Then interview with `AskUserQuestion`. Its limits shape the plan: **at most 4
questions per call and 2 to 4 options per question**, and "Other" is always
added for you. Work in rounds:

1. **Capabilities, by group.** One `multiSelect` question per catalog `group`
   that has anything worth offering (Rosters, Skills, Workflow, Guardrails,
   GitHub, Docs). Put recommended items first and suffix them with `(Recommended)`.
   Write each `description` from the catalog `summary`, tailored to this repo
   ("Your `src/web/` is plain HTML/CSS. This keeps it on current platform
   features."). If a group has more than 4 candidates, split it across two
   questions. Do not drop candidates silently.
2. **Exclusive variants.** For every chosen capability with `"variantMode":
   "one"`, ask which variant to install in a single-select question. Its
   **Interview** section gives the options and the default. If the repo
   already delivers it one way, that is an existing equivalent (§3), not an
   answer: offer replace, merge or skip for it.
3. **Members.** For every chosen capability that has `members`, ask which to keep
   (`multiSelect`, all recommended by default). Skip the question when a
   capability has 4 or fewer members and the user picked it as recommended.
   Instead, say "installing all four reviewers; say if you want fewer."
4. **Delivery.** If any chosen capability has `"plugin": true`, ask once for
   all of them: **copy into the repo** or **enable as plugins** (§4 Plugin
   delivery). Recommend copy when the repo is used from web sessions or by
   anyone without read access to claude-seed; otherwise recommend plugins.
   A capability with pruned members is always copied; say so.
5. **Follow-ups.** Each capability's `CAPABILITY.md` has an **Interview** section
   listing what only the user can decide. Ask only questions whose answers you
   could not get from the survey. Batch them, up to 4 per call.
6. **Placeholders.** Fill every placeholder you can from the survey. Ask only
   about the ones you could not determine, and offer your best guess as the
   first option.

Keep it brisk. Two or three `AskUserQuestion` calls is typical, and five is a
lot. Never ask what the code already answered.

## 3. Plan, then confirm

Before writing anything, show the plan as a compact table:

```
Capability              Files                                   Action
roster-review           .claude/agents/code-reviewer.md         create
                        .claude/agents/security-reviewer.md     create
permissions-baseline    .claude/settings.json                   merge (adds 102 allow, 43 ask)
claude-md-house-style   CLAUDE.md                               insert section
```

Call out anything that **replaces or changes** an existing file. If a target
file already exists and is not owned by a previous seed, the default is to
**keep the target's file and skip ours**, and say so. Overwriting the user's
work needs an explicit yes.

**Existing equivalents.** The target often already does what a capability
does, under another name: a purge workflow, a SessionStart hook, a PR
template, a skill installed another way. Each capability's install notes name
what to look for. When you find one, the plan says **replace**, **merge** or
**skip** for it, with a reason, and the user confirms. Never install a second
copy next to the first, and never replace an existing guard (a hook, a deny
list) with one that blocks less. A confirmed **replace** removes the old file and its
`settings.json` entry, the one exception to never removing a target key. A
**skip** is recorded in the lock's `skipped` map with the reason, so updates
don't offer it again.

Ask for one confirmation for the whole plan. Do not ask per file.

## 4. Install

For each chosen capability, read its `CAPABILITY.md` **Install notes** first.
They can override anything below.

**Mapping.** Everything under `capabilities/<id>/files/` is copied to the same
relative path in the target. `files/.claude/agents/x.md` goes to
`.claude/agents/x.md`. Pruned members are not copied. For variants, copy the
chosen `capabilities/<id>/variants/<variant>/` tree on top of `files/` using
the same mapping. For an exclusive capability, `files/` may be absent: copy it
if present, plus the one chosen variant, and nothing from the others.

**Strategies.** Pick the strategy by destination:

| Destination | Strategy |
|---|---|
| `.claude/settings.json` | **Merge JSON.** Deep-merge objects. For arrays, take the union and keep the target's order first. Never remove a key the target has. Hook entries are the same hook when they run the same script, however the command is quoted. Add ours as a new matcher group rather than editing one of the target's. **Permission lists need one more step.** Claude Code applies `deny` over `ask` over `allow`, so a plain union would silently override the target's choices. Before merging, drop any of our `ask` or `deny` entries that the target already has in `allow` (and any of our `allow` entries the target has in `ask` or `deny`). The target's decision stands. List every dropped entry in the plan so the user can reconsider. |
| `CLAUDE.md`, `AGENTS.md`, `.claude/README.md` | **Insert section.** Our file is a fragment wrapped in `<!-- seed:<id> -->` … `<!-- /seed:<id> -->` markers. If the markers already exist, replace what is between them. Otherwise insert the fragment where it reads naturally, usually after the project overview. If the target has `AGENTS.md` and a short `CLAUDE.md` that points to it, write to `AGENTS.md`. If that pointer is prose ("see AGENTS.md"), offer to replace it with the import line `@AGENTS.md`, which loads the file instead of hoping it gets read. Create a file only if neither exists. Leave blocks that other tools manage (such as `<!-- BEGIN:turborepo-agent-rules -->`) exactly as they are, and never insert inside one. |
| A `*.yml` that already exists (`dependabot.yml`) | **Merge YAML** by hand: add our entries (such as `updates:` items) after the target's, skip any the target already covers, and keep its comments. |
| `.github/…` | **Copy.** Shipped workflows pin every action by SHA; keep it that way when adapting. An existing workflow doing the same job is an existing equivalent (§3). |
| Anything else | **Copy.** If the destination exists and is not in the lock, follow the plan you confirmed (by default, skip). |

### Plugin delivery

A capability with `"plugin": true` can be enabled from this repo's plugin
marketplace (`.claude-plugin/marketplace.json`, named `evansmith-seed`)
instead of copied. Its agents and skills then update with `/plugin
marketplace update evansmith-seed`, not by re-seeding. Copy no files; merge
two entries into the target's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "evansmith-seed": { "source": { "source": "github", "repo": "evansmith1377/claude-seed" } }
  },
  "enabledPlugins": { "roster-review@evansmith-seed": true }
}
```

What the user must know, so put it in the plan:

- **Web sessions don't get them.** Cloud sessions skip plugins that repo
  settings enable. Copied files do load there.
- **Everyone needs read access to claude-seed.** It's private. Claude Code
  fetches it with the machine's git credentials: an SSH key for GitHub, or
  `gh auth login` and `gh auth setup-git` for HTTPS (set
  `CLAUDE_CODE_PLUGIN_PREFER_HTTPS=1` without an SSH key).
- **It tracks claude-seed's `main`,** not the commit in the lock, and updates
  only when someone runs the update (auto-update is off unless turned on in
  `/plugin`). So if the user seeds from another branch or commit (§0), copy
  instead, and say why.
- **Teammates are asked to trust the folder** before the marketplace loads.
- **Names gain a prefix.** Agents load as `roster-review:code-reviewer` and
  skills as `/panel:panel`. The bare `/panel` also works unless another skill
  has that name. Give the prefixed forms in the report.

If the target already has an `extraKnownMarketplaces.evansmith-seed` entry,
it is the user's: leave it as it is and don't lock it. `roster-lenses`
still writes its lens agents into `.claude/agents/` under plugin delivery,
and they are locked under `generated` as usual (§6).

Write these keys only to the repo's `.claude/settings.json`, never to user
settings, which reach one person. If the target already has copies of the
same agents or skills, the plan says **replace**: a copy and a plugin of the
same name both load.

### Placeholders

Tokens look like `{{UPPER_SNAKE}}` and are listed per capability in
`catalog.json`. Replace each one with the real value. `{{CHECK_COMMAND}}`
should be **one** command: an existing aggregate script or target, or, if there
is none, one you propose adding (a `check` script, `make check`) in the plan.
Otherwise the chain gets copied into every file that names it and drifts from
CI. Chain with `&&` in CI's order only if the user declines, or when the stack
has no natural home for one (a .NET repo with no script runner:
`dotnet build <sln> && dotnet test <sln>`, or a `build.ps1` the user agrees to
add). If a placeholder
has no meaningful value for this target (for example, there is no
typecheck step), remove the line or sentence that carries it. Do not leave an
empty or invented command. **No placeholder token may survive installation.**

### Adapting

**Adapt, lightly.** Templates are written to be generic. Where a sentence is
obviously false for this target (it mentions `npm` in a Python repo), fix it. Do
not otherwise rewrite our files. Lock hashes are taken after adaptation, so
light edits are fine, and keeping them light keeps future diffs readable.

**Line endings.** When you merge into or insert into an existing file, keep
its line endings and final newline. Rewriting CRLF as LF (or the reverse)
turns a two-line change into a whole-file diff and loses blame.

**Executable bits.** For every `*.sh` you write, run `chmod +x`, and inside a git
repo also run `git update-index --add --chmod=+x <path>` so the bit survives
Windows checkouts.

## 5. Verify

Before you report done:

- Every JSON file you wrote or merged parses.
- Every agent and skill file has valid YAML frontmatter, and its `name` matches
  its file or directory name.
- `grep -rnE '\{\{[A-Z0-9_]+\}\}'` across the files you wrote finds nothing.
  Match the token shape exactly: vendored guides can legitimately contain
  `{{ … }}` template syntax.
- Every `uses:` in a workflow you wrote is pinned to a full SHA. Adapting a
  workflow must not unpin it.
- `git check-ignore` reports none of the files you wrote, unless the plan said
  they'd stay local.
- Every hook referenced in `settings.json` exists and is executable. Feed each
  PreToolUse hook one harmless payload (`{"tool_input":{"command":"git status"}}`)
  and check it exits 0. A hook that blocks everything is worse than none.
- `allow` has no blanket script runner that the target didn't already have:
  a package manager or exec wrapper with a wildcard (`npm run:*`, `pnpm:*`,
  `npx:*`, `uv run:*`, `make:*`, also as `npm.cmd`), an interpreter with a
  wildcard script, directory or code (`node:*`, `node scripts/:*`,
  `bash ./scripts/*`, `pwsh -File:*`, `Invoke-Pester:*`), or a wildcard
  script path such as `./scripts/*`.
- `git diff --stat` and `git diff --ignore-cr-at-eol --stat` agree for files
  that existed before. If they differ, you rewrote line endings; restore them.
- If you changed `settings.json`, re-read the merged result once from the top as
  a reviewer would. A merge that put a general-purpose interpreter in `allow` is
  a regression, even if it was syntactically correct.

## 6. Lock and report

Write `.claude/seed.lock.json`:

```json
{
  "source": "evansmith1377/claude-seed",
  "commit": "<full sha from step 0>",
  "seededAt": "<ISO date>",
  "capabilities": {
    "roster-review": {
      "members": ["code-reviewer", "security-reviewer"],
      "variant": null,
      "placeholders": {},
      "adaptations": ["exact-name allow entries for the target's test scripts"],
      "files": {
        ".claude/agents/code-reviewer.md": "sha256:<hash of the file as written>"
      }
    },
    "roster-lenses": {
      "delivery": "plugin",
      "members": ["add-lens"],
      "variant": null,
      "placeholders": {},
      "adaptations": [],
      "files": { ".claude/settings.json#enabledPlugins:roster-lenses@evansmith-seed": "sha256:…" },
      "generated": { ".claude/agents/lens-tenant-isolation.md": "sha256:…" }
    }
  },
  "marketplace": { ".claude/settings.json#extraKnownMarketplaces:evansmith-seed": "sha256:…" },
  "skipped": {
    "session-start-dotnet": "existing equivalent: .claude/hooks/session-start.sh also provisions Postgres"
  }
}
```

For merge and insert strategies, hash only the **section you own**. For an
inserted section, that's the bytes from the opening marker line through the
closing marker line, with LF line endings. For `settings.json`, it's the
canonical JSON (keys sorted, `,` and `:` separators with no spaces, no trailing
newline) of the value at the lock key: the whole `permissions` object for
`#permissions`, and the matcher group containing the script for a hook key. That way the user's own edits elsewhere in the file
never read as drift. Several capabilities write into the same settings key, so
name the owned part by what is yours alone:

| Contribution | Lock key |
|---|---|
| Permission entries | `.claude/settings.json#permissions` (the allow/ask/deny entries this capability added) |
| A hook | `.claude/settings.json#hooks.<Event>:<script path>`, e.g. `#hooks.PreToolUse:.claude/hooks/guard-secrets.sh` |
| An entry in a map-valued key (`enabledPlugins`, `env`, …) | `.claude/settings.json#<key>:<entry>`, e.g. `#enabledPlugins:modern-web-guidance@claude-plugins-official` (the value is `true`) |
| Any other key | `.claude/settings.json#<key>` |
| A section inserted into a Markdown file | The file actually written: `AGENTS.md`, not the `CLAUDE.md` the catalog names |
| Entries merged into YAML | `.github/dependabot.yml#updates` (the entries this capability added) |

A capability enabled as a plugin has `"delivery": "plugin"`, all its members,
and one file key, `.claude/settings.json#enabledPlugins:<id>@evansmith-seed`.
The marketplace entry is shared by every plugin capability, so it is locked
once, at the top level, and only if this seed wrote it:
`"marketplace": { ".claude/settings.json#extraKnownMarketplaces:evansmith-seed":
"sha256:…" }`. No `delivery` means `"copy"`, so older locks stay valid.

`variant` records the chosen variants: `null` for none, a name for one, an
array of names when several layered variants were chosen. For an exclusive
capability it is always a single name, since updates install that variant
again.

A lock key coarser than this table (an older lock's bare `#hooks` or
`#enabledPlugins`, say)
means that capability's own fragment. Rebuild the precise key from the
capability's `settings.json` and rewrite the lock in that form. A coarse
map-valued key (`#enabledPlugins`) hashed the whole object, other entries
included, so don't trust its hash. Drift means only that our entry no
longer has our value. Ignore the other entries, then lock the per-entry key.

Files a capability **generates** rather than copies (for example the lens
agents `roster-lenses` writes), and copied skeletons its Install notes say
become the project's (`design-record`'s `docs/PLAN.md`), go under that
capability's `generated` map with their hashes. On update they are the user's files. Never overwrite them with
upstream content, since there is none. Files generated later, after the seed,
aren't in the lock at all. Removal finds them by the capability's naming
pattern and asks about each.

List every change you made beyond filling placeholders under `adaptations`, one
short line each. The hashes are taken after those changes, so an updater would
otherwise see the files as pristine, overwrite them with upstream content and
lose the adaptations without noticing.

Then report in a few lines: what was installed, what was skipped and why, any
follow-up the user must do (for example, "restart the session so the new agents
load"; for plugins, also "accept the trust prompt"), and a suggested commit
message. **Do not commit or push unless asked.**

## Updating

When `.claude/seed.lock.json` exists:

1. Pull the source. Run `git -C <source> diff --stat <lock.commit> HEAD --
   capabilities catalog.json` to see what changed upstream, and
   `git -C <source> diff <lock.commit> HEAD -- CHANGELOG.md` for what the
   changelog gained since then.

   Apply every **Breaking** entry since the locked commit to the lock first,
   before anything below, or renamed files read as orphans and step 3 offers
   a new name as if the user had never chosen it. Then check what is left:
   - A locked capability, member or variant the catalog no longer has, with no
     entry explaining it: leave the lock entry and its files alone and tell
     the user. The absence alone is never a reason to delete anything.
   - A locked exclusive capability whose `variant` is `null` or not in its
     `variants` predates the split. If no entry applies, infer the variant
     from the locked files and confirm it with the user. Never re-ask the
     choice as if it were a fresh seed.
   - A renamed id carries its `skipped` entry along, and a skip for a
     capability that is now installed is dropped.

   Then rewrite any lock key coarser than the §6 table, checking drift
   against its old hash **before** merging anything new into that file, or
   another capability's addition reads as the user's edit.
2. For every locked file, compare three hashes:
   - **Target equals lock** (the user has not touched it). Safe to update. Show
     it in the plan as `update`, then re-apply that capability's recorded
     `adaptations` to the new upstream content, and say so in the plan.
   - **Target differs from lock** (the user edited it). Show the upstream diff
     and the local diff, then ask: keep theirs, take ours, or merge by hand
     together.
   - **Target file missing** (the user deleted it). Treat it as an intentional
     removal. Do not restore it, and ask whether to drop that member from the
     lock.

   A plugin capability has no copied files to compare. Its upstream changes
   reach the repo through the marketplace; mention them from the CHANGELOG.
   Check its `enabledPlugins` entry: `false` or missing is the user turning
   it off, like a deleted file, so ask whether to drop it. Drift-check the
   lock's shared `marketplace` key the same way as any settings key. If the
   repo is now used from web sessions, offer switching back to copy.
3. Offer capabilities that are new since the locked commit, using the same
   interview rules as before but only for what is new. For a copied
   capability that is now `"plugin": true`, offer the switch only when every
   locked file still matches its hash, `adaptations` is empty, all members
   are installed, the repo isn't used from web sessions, and any copied
   `panel`, `plan-feature`, `ship-check` or `add-lens` already finds plugin
   agents (or is updated in the same plan); otherwise keep the copy and say
   why. The switch
   deletes the copies, so it needs its own yes. Switching back is a removal
   of the `enabledPlugins` entry plus a fresh copy.
4. Plan, confirm, install, verify, and rewrite the lock exactly as for a fresh
   seed.

### Removing

A user can also ask to **remove** a capability. Delete the files whose hashes
still match the lock. List the ones that do not match and ask about each. Files
under `generated` are the user's, so ask about each of those too, even when
the hash matches. Also ask about files matching the capability's naming
pattern that the lock doesn't list (§6), such as lenses written after the
seed. Remove our marked sections and our `settings.json` contributions on the same terms:
what still matches its lock hash goes, anything else (a plugin the user set to
`false`, say) is asked about. Then drop the entry from the lock. When no remaining
capability has `"delivery": "plugin"`, remove the marketplace settings key if
it still matches the lock's `marketplace` hash (ask otherwise), then drop that
lock entry.

### Switching an exclusive variant

Switching is a removal of the old variant followed by
an install of the new one, under the rules above. It deletes files, so it
needs its own yes in the plan. Unmarked prose an older seed wrote for the old
variant (a "vendored from…" line in `.claude/README.md`) has no lock hash:
show it and ask, never delete it by guesswork.

## Rules of thumb

- **The user's repo wins.** Existing files, existing conventions, and existing
  permission decisions are not ours to "improve" during a seed.
- **Fewer, better.** When unsure whether to recommend something, offer it
  instead. A repo with five agents it uses beats one with twenty it ignores.
- **Show before writing.** Nothing lands that wasn't in the confirmed plan.
- **No silent skips.** If a capability failed to install, or you skipped a file,
  say so in the report.
