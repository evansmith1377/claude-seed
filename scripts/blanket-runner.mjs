// Invariant 8 (CLAUDE.md): no allow rule may be a blanket script runner, because it
// would run any script, including one written a moment ago, without a prompt.
// validate.mjs imports this and runs the cases at the bottom, so the matcher can't regress.
//
// The rule's command is split into words, and `:*` is read as ` *`. A `*` matches
// anywhere, so any text after it narrows nothing. A rule is blanket when:
//   - the command word itself has a `*` (`*`, `./scripts/*`);
//   - a known runner reaches a `*` before the word that names what runs (`node:*`,
//     `pwsh -ep Bypass -File:*`, `npm --prefix . run:*`). Flags don't name anything,
//     and neither do the values of the flags in VALUE_FLAGS;
//   - the word that names what runs is a directory with a `*` after it (`node scripts/:*`);
//   - a code flag (`-c`, `-Command`) or a STRICT cmdlet is followed by a `*` anywhere;
//   - the command it runs is itself blanket (`uv run python:*`, `env node:*`).
// Matching ignores case, a path, a `.cmd`/`.exe` shim, PowerShell's `&`/`.` operator
// and leading `VAR=value` assignments, the same as the shells do.

// Runners whose first positional word is the script, code or command to run.
const DIRECT = new Set([
  'bash', 'sh', 'zsh', 'node', 'python', 'python3', 'py', 'ruby', 'perl', 'tsx', 'ts-node',
  'pwsh', 'powershell', 'cmd', 'make', 'just', 'task', 'rake', 'gradle', 'gradlew',
  'npx', 'pnpx', 'bunx', 'uvx', 'corepack', 'env', 'sudo', 'xargs', 'start',
]);
// PowerShell cmdlets that take code or load modules through their parameters, so any `*` is blanket.
const STRICT = new Set([
  'invoke-expression', 'iex', 'invoke-command', 'icm', 'start-process', 'saps',
  'invoke-pester', 'invoke-scriptanalyzer',
]);
// Runners that run anything behind these subcommands. For a package manager,
// a bare wildcard (`npm *`) also counts, since its positional word is a script name.
const SUBCOMMANDS = {
  npm: ['run', 'run-script', 'exec', 'x'], pnpm: ['run', 'exec', 'dlx'], yarn: ['run', 'exec', 'dlx', 'node'],
  bun: ['run', 'x'], uv: ['run', 'tool'], poetry: ['run'], pipenv: ['run'], pdm: ['run'], hatch: ['run'],
  pipx: ['run'], dotnet: ['run', 'exec'], cargo: ['run'], go: ['run'], deno: ['run', 'eval', 'task'],
  turbo: ['run'], nx: ['run', 'exec'],
};
// Flags whose next word is a value. Never list one whose next word is the code or
// script that runs (`-m`, `-File`): that word is the thing the rule must name.
const PM_FLAGS = ['--prefix', '-c', '--dir', '--filter', '-f', '-w', '--workspace', '--cwd', 'workspace'];
const PWSH_FLAGS = ['-executionpolicy', '-ep', '-ex', '-workingdirectory', '-wd', '-configurationname', '-settingsfile', '-windowstyle'];
const PY_FLAGS = ['-x', '-w'];
const VALUE_FLAGS = {
  npm: PM_FLAGS, pnpm: PM_FLAGS, yarn: PM_FLAGS, bun: PM_FLAGS,
  pwsh: PWSH_FLAGS, powershell: PWSH_FLAGS, python: PY_FLAGS, python3: PY_FLAGS, py: PY_FLAGS,
  node: ['-r', '--require', '--import', '--loader', '--experimental-loader', '-c', '--conditions'],
  make: ['-c', '-f', '--directory', '--file', '--makefile'],
};
// Flags whose value is code: after one, any `*` is blanket.
const CODE_FLAGS = ['-c', '-e', '--eval', '-p', '--print', '-command', '-encodedcommand', '-ec', '/c', '/k'];
// Flags that name what runs, the way a subcommand does: `node --test` is the
// stack's test runner, trusted like `pytest:*`.
const NAMING_FLAGS = { node: ['--test'] };

export function blanketRunner(command) {
  const words = command.replace(/:\*/g, ' *').trim().split(/\s+/);
  while (words[0] === '&' || words[0] === '.' || /^\w+=/.test(words[0] ?? '')) words.shift();
  if (!words.length || words[0].includes('*')) return true;
  const name = words[0].split(/[\\/]/).pop().toLowerCase().replace(/\.(cmd|exe|bat|ps1)$/, '');
  if (STRICT.has(name)) return words.some((w) => w.includes('*'));
  const subs = SUBCOMMANDS[name];
  if (!DIRECT.has(name) && !subs) return false;
  // The index of the next word that names what runs, or -1 if a `*` comes first.
  const skipFlags = (i) => {
    for (; i < words.length; i++) {
      const w = words[i].toLowerCase();
      if (w.includes('*')) return -1;
      if (NAMING_FLAGS[name]?.includes(w)) return i;
      if (CODE_FLAGS.includes(w) && words.slice(i + 1).some((x) => x.includes('*'))) return -1;
      const flag = w === '--' || /^--?[a-z]/.test(w) || (name === 'cmd' && /^\/[a-z]$/.test(w));
      if (VALUE_FLAGS[name]?.includes(w)) i++;
      else if (!flag) return i;
    }
    return words.length;
  };
  let i = skipFlags(1);
  while (i >= 0 && subs?.includes(words[i]?.toLowerCase())) i = skipFlags(i + 1);
  if (i < 0) return true;
  if (i >= words.length) return false;
  if (/[\\/]$/.test(words[i]) && words.slice(i + 1).some((x) => x.includes('*'))) return true;
  return blanketRunner(words.slice(i).join(' '));
}

// One group per line, so a new shape is a one-line addition.
export const MUST_FLAG = [
  '*', './*:*', 'scripts/*', '& ./build/*.ps1', '& :*',
  'npm run:*', 'NPM RUN *', 'npm.cmd run-script *', 'npm run-script:*', 'npm run *:*', 'npm run:**', 'npm *:*', 'npm run --:*',
  'pnpm:*', 'pnpm -r run:*', 'pnpm --filter web run:*', 'npm --prefix . run:*', 'yarn workspace web run:*', 'yarn node:*',
  'yarn *', 'bun run:*', 'pnpm dlx:*', 'npm exec -- *', 'C:\\tools\\npm.cmd run:*', '& npm run:*', 'NODE_ENV=test npm run:*',
  'npx:*', 'npx.cmd *', 'npx --yes:*', 'npx -y *', 'bunx --bun:*', 'uvx:*', 'corepack pnpm:*',
  'uv run:*', 'uv run --:*', 'uv tool run:*', 'uv run python:*', 'poetry run python:*', 'poetry run *',
  'dotnet run:*', 'cargo run:*', 'go run:*', 'deno run:*', 'deno task:*', 'turbo run:*', 'nx run:*',
  'make:*', 'make *:*', 'make -C dir *', 'make -f x:*', 'just:*', 'task:*', 'rake:*', './gradlew:*',
  'env:*', 'env node:*', 'sudo:*', 'xargs:*', 'tsx:*', 'ts-node:*',
  'bash ./scripts/*', 'bash scripts/:*', 'sh -x ci/*.sh', 'node scripts/*:*', 'node scripts/:*', 'node ./:*', 'node:*',
  'node -r ./x:*', 'node --require x:*', 'python -m:*', 'python3 -c:*', 'python scripts/:*', 'python -X dev:*', 'cmd /c:*',
  'pwsh:*', 'pwsh -File:*', 'pwsh -File ./scripts/*', 'pwsh -File ./scripts/:*', 'pwsh ./scripts/:*', 'pwsh -Command Invoke-Pester:*',
  'PWSH.EXE -NoProfile -ExecutionPolicy Bypass -File:*', 'pwsh -NoProfile -ep Bypass -File:*',
  'powershell -ExecutionPolicy:Bypass -File:*', 'pwsh -nop -ep bypass -f:*',
  'Invoke-Pester:*', 'Invoke-Pester -Path ./tests:*', 'invoke-scriptanalyzer *', 'Invoke-ScriptAnalyzer -Path . -CustomRulePath:*',
  'iex:*', 'Invoke-Command:*', 'icm:*', 'Start-Process:*',
];
export const MUST_PASS = [
  'git:*', 'git diff:*', 'ls ./src/*', 'cat:*', 'shellcheck:*',
  'npm test:*', 'npm run typecheck:*', 'npm run lint:*', 'npm run', 'npm ci', 'pnpm install --frozen-lockfile',
  'pnpm -w run lint:*', 'npx tsc:*', 'npx -y tsc:*', 'pnpm exec tsc:*', 'uv run pytest:*', 'uv sync',
  'dotnet test:*', 'dotnet --version', 'make', 'make test:*', 'make -C docs html', 'just test:*',
  'python -m pytest:*', 'node --version', 'node --test:*', 'pwsh --version',
  'pwsh -NoProfile -File ./build/Test.ps1:*', './build/Test.ps1:*', 'bash scripts/check.sh',
  'Invoke-Pester', 'Invoke-Pester -CI', 'Invoke-Pester -Path ./tests -CI', 'Invoke-ScriptAnalyzer -Path . -Recurse',
];
