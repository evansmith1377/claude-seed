// Invariant 8 (CLAUDE.md): no allow rule may be a blanket script runner, because it
// would run any script, including one written a moment ago, without a prompt.
// validate.mjs runs the cases at the bottom, which are the spec, so the matcher can't
// regress. A rule's `:*` reads as ` *`, and a `*` matches anywhere, so text after it
// narrows nothing. A known runner is blanket if it reaches a `*` before the word that
// names what runs, if that word is a directory, or if what it runs is itself blanket.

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
// Runners that run anything behind these subcommands. For a package manager, a bare
// wildcard (`npm *`) also counts, since its positional word is a script name.
const SUBCOMMANDS = {
  npm: ['run', 'run-script', 'exec', 'x'], pnpm: ['run', 'exec', 'dlx'], yarn: ['run', 'exec', 'dlx', 'node'],
  bun: ['run', 'x'], uv: ['run', 'tool'], poetry: ['run'], pipenv: ['run'], pdm: ['run'], hatch: ['run'],
  pipx: ['run'], dotnet: ['run', 'exec'], cargo: ['run'], go: ['run'], deno: ['run', 'eval', 'task'],
  turbo: ['run'], nx: ['run', 'exec'],
};
// An unknown flag is taken to consume the next word as its value. That fails closed:
// a flag missing from these lists makes a named rule look blanket, which validate shows,
// rather than letting a blanket one pass.
const NO_VALUE = { npx: ['-y', '--yes'], pnpx: ['-y', '--yes'], bunx: ['--bun'], pwsh: ['-noprofile', '-nop', '-noninteractive', '-nologo'] };
NO_VALUE.powershell = NO_VALUE.pwsh;
// Flags whose next word is the script or module that runs.
const NAMES_NEXT = { python: ['-m'], python3: ['-m'], py: ['-m'], pwsh: ['-file', '-f'], powershell: ['-file', '-f'] };
// Flags whose value is code: after one, any `*` is blanket.
const CODE_FLAGS = ['-c', '-e', '--eval', '-p', '--print', '-command', '-encodedcommand', '-ec', '/c', '/k'];
// Trusted like `pytest:*`: the stack's own test runner.
const TRUSTED = ['node --test'];

export function blanketRunner(command) {
  const words = command.replace(/:\*/g, ' *').trim().split(/\s+/);
  while (words[0] === '&' || words[0] === '.' || /^\w+=/.test(words[0] ?? '')) words.shift();
  if (!words.length || words[0].includes('*')) return true;
  const name = words[0].split(/[\\/]/).pop().toLowerCase().replace(/\.(cmd|exe|bat|ps1)$/, '');
  if (STRICT.has(name)) return words.some((w) => w.includes('*'));
  if (TRUSTED.some((t) => `${name} ${words.slice(1).join(' ')} `.toLowerCase().startsWith(`${t} `))) return false;
  const subs = SUBCOMMANDS[name];
  if (!DIRECT.has(name) && !subs) return false;
  const isFlag = (w) => /^--?[a-z]/i.test(w ?? '') || /^\/[a-z]$/i.test(w ?? '');
  // The index of the word that names what runs, or -1 if a `*` comes first.
  const skipFlags = (i) => {
    for (; i < words.length; i++) {
      const w = words[i].toLowerCase();
      if (w.includes('*')) return -1;
      if (CODE_FLAGS.includes(w) && words.slice(i + 1).some((x) => x.includes('*'))) return -1;
      if (NAMES_NEXT[name]?.includes(w)) return i + 1;
      if (w === '--' || NO_VALUE[name]?.includes(w)) continue;
      if (!isFlag(w)) return i;
      if (words[i + 1] !== undefined && !isFlag(words[i + 1]) && words[i + 1] !== '--') i++; // its value
      if (words[i].includes('*')) return -1;
    }
    return words.length;
  };
  let i = skipFlags(1);
  while (i >= 0 && subs?.includes(words[i]?.toLowerCase())) i = skipFlags(i + 1);
  if (name === 'yarn' && /^workspaces?$/i.test(words[i] ?? '')) return blanketRunner(['yarn', ...words.slice(i + 2)].join(' '));
  if (i < 0) return true;
  if (i >= words.length) return false;
  if (/[\\/]$/.test(words[i]) && words.slice(i + 1).some((x) => x.includes('*'))) return true;
  return blanketRunner(words.slice(i).join(' '));
}

// One group per line, so a new shape is a one-line addition.
export const MUST_FLAG = [
  '*', './*:*', 'scripts/*', '& ./build/*.ps1', '& :*',
  'npm run:*', 'NPM RUN *', 'npm.cmd run-script *', 'npm run-script:*', 'npm run *:*', 'npm run:**', 'npm *:*', 'npm run --:*',
  'pnpm:*', 'pnpm -r run:*', 'pnpm --filter web run:*', 'npm --prefix . run:*', 'npm --loglevel silent run:*',
  'yarn workspace web run:*', 'yarn node:*', 'yarn *', 'bun run:*', 'pnpm dlx:*', 'npm exec -- *',
  'C:\\tools\\npm.cmd run:*', '& npm run:*', 'NODE_ENV=test npm run:*',
  'npx:*', 'npx.cmd *', 'npx --yes:*', 'npx -y *', 'bunx --bun:*', 'uvx:*', 'corepack pnpm:*',
  'uv run:*', 'uv run --:*', 'uv tool run:*', 'uv run python:*', 'poetry run python:*', 'poetry run *',
  'dotnet run:*', 'cargo run:*', 'go run:*', 'deno run:*', 'deno task:*', 'turbo run:*', 'nx run:*',
  'make:*', 'make *:*', 'make -C dir *', 'make -f x:*', 'make -j 4:*', 'just:*', 'task:*', 'rake:*', './gradlew:*',
  'env:*', 'env node:*', 'sudo:*', 'xargs:*', 'tsx:*', 'ts-node:*',
  'bash ./scripts/*', 'bash scripts/:*', 'bash -c echo *', 'sh -x ci/*.sh', 'node scripts/*:*', 'node scripts/:*', 'node ./:*',
  'node:*', 'node -r ./x:*', 'node --require x:*', 'node --env-file .env:*',
  'python -m:*', 'python3 -c:*', 'python -c foo:*', 'python scripts/:*', 'python -X dev:*', 'cmd /c:*',
  'pwsh:*', 'pwsh -File:*', 'pwsh -File ./scripts/*', 'pwsh -File ./scripts/:*', 'pwsh ./scripts/:*', 'pwsh -Command Invoke-Pester:*',
  'PWSH.EXE -NoProfile -ExecutionPolicy Bypass -File:*', 'pwsh -NoProfile -ep Bypass -File:*', 'pwsh -OutputFormat Text -File:*',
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
