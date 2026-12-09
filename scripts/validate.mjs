#!/usr/bin/env node
// Consistency checks for claude-seed. Enforces the invariants listed in
// CLAUDE.md § Invariants. No dependencies, on purpose: see CLAUDE.md § Commands.
//
//   node scripts/validate.mjs               check everything; exit 1 on any error
//   node scripts/validate.mjs --catalog-md  also regenerate the tables in CATALOG.md
//                                           and .claude-plugin/marketplace.json
//
// It also runs capabilities/*/tests/*.sh with bash, and `claude plugin validate`
// on the marketplace, when those commands are available.

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs';
import { spawnSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { join, relative, sep, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blanketRunner, MUST_FLAG, MUST_PASS } from './blanket-runner.mjs';
import { decide, MUST_PROMPT, MUST_ALLOW, DELETE_MUST_PROMPT, DELETE_MUST_ALLOW, SHELL_MUST_PROMPT, SHELL_MUST_ALLOW, EDIT_MUST_ASK } from './git-rules.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const capsDir = join(root, 'capabilities');
const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);
const posix = (p) => p.split(sep).join('/');

const KINDS = ['agents', 'skill', 'prompts', 'settings', 'hook', 'claude-md', 'docs', 'github'];
const SECTIONS = ['Purpose', 'What gets installed', 'Install notes', 'Interview', 'After install'];
const PLACEHOLDER = /\{\{([A-Z0-9_]+)\}\}/g;
// A near-miss placeholder (`{{testCommand}}`, `{{ TEST_COMMAND }}`) would survive into
// targets unfilled. Only bare words with a capital count, so Go templates (`{{.Names}}`),
// lowercase Handlebars helpers (`{{end}}`) and `${{ }}` pass. A capitalised Handlebars
// variable (`{{Title}}`) fails too, so a capability shipping one must be vendored.
const NOT_PLACEHOLDER = /(?<!\$)\{\{(?![A-Z0-9_]+\}\})[ \t]*(?=\w*[A-Z])[A-Za-z]\w*[ \t]*\}\}/g;
// The git/gh commands in one tool's rules, lowercased (PowerShell rules ignore case), as one comparable string.
const GIT_GH_RULE = /^(Bash|PowerShell)\(((?:git|gh) .*)\)$/i;
const gitGh = (list, tool) => (list ?? []).map((x) => GIT_GH_RULE.exec(x)).filter((m) => m?.[1] === tool).map((m) => m[2].toLowerCase()).sort().join('\n');
// Invariant 8: the matcher and its spec cases live in blanket-runner.mjs.
for (const c of MUST_FLAG) if (!blanketRunner(c)) fail('scripts/blanket-runner.mjs', `misses "${c}"`);
for (const c of MUST_PASS) if (blanketRunner(c)) fail('scripts/blanket-runner.mjs', `flags the exact rule "${c}"`);
const gitChecked = new Set(); // shell tools whose shipped git rules met invariant 12's cases
let deleteChecked = false; // whether the base Bash delete rules met the DELETE_ cases
const TEXT = /\.(md|json|sh|ps1|txt|ya?ml|js|mjs|ts|toml)$/i;
// A plugin delivers files/.claude as-is, so it may hold only what a plugin loads
// the same way a copy does: agents and skills.
const PLUGIN_FILE = /^\.claude\/(agents\/[^/]+\.md|skills\/[^/]+\/.+)$/;
// Agent frontmatter a plugin agent silently ignores.
const PLUGIN_IGNORED = /^(permissionMode|hooks|mcpServers|initialPrompt):/m;

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

function frontmatter(file) {
  const text = readFileSync(file, 'utf8').replace(/^﻿/, '');
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const field = (k) => m[1].match(new RegExp(`^${k}:\\s*(.*)$`, 'm'))?.[1].trim().replace(/^["']|["']$/g, '');
  return { name: field('name'), description: field('description'), raw: m[1] };
}

// A plain (unquoted) scalar can't hold ': ' or ' #': a YAML parser reads the first
// as a nested mapping and the second as a comment, so the agent or skill fails to
// load, or loads with half its description.
function unquotedColon(fm) {
  const v = fm.raw.match(/^description:[ \t]*(.*)$/m)?.[1] ?? '';
  return !/^["'|>]/.test(v) && /: | #/.test(v);
}

// ---- catalog ---------------------------------------------------------------

let catalog;
try {
  catalog = JSON.parse(readFileSync(join(root, 'catalog.json'), 'utf8'));
} catch (e) {
  console.error(`catalog.json: ${e.message}`);
  process.exit(1);
}

const ids = new Set();
const byId = new Map(catalog.capabilities.map((c) => [c.id, c]));
const dirs = readdirSync(capsDir).filter((d) => statSync(join(capsDir, d)).isDirectory());

for (const cap of catalog.capabilities) {
  const where = `catalog:${cap.id ?? '?'}`;
  for (const k of ['id', 'group', 'kind', 'title', 'summary', 'recommendWhen']) {
    if (!cap[k]) fail(where, `missing "${k}"`);
  }
  if (ids.has(cap.id)) fail(where, 'duplicate id');
  ids.add(cap.id);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(cap.id)) fail(where, 'id must be kebab-case');
  if (!catalog.groups.includes(cap.group)) fail(where, `unknown group "${cap.group}"`);
  if (!KINDS.includes(cap.kind)) fail(where, `unknown kind "${cap.kind}"`);
  for (const k of ['requires', 'conflicts']) {
    for (const r of cap[k] ?? []) {
      const other = byId.get(r);
      if (!other) fail(where, `${k} unknown "${r}"`);
      else if (k === 'conflicts' && !other.conflicts?.includes(cap.id)) fail(where, `conflicts with "${r}", which doesn't list it back`);
    }
  }
  if (cap.variantMode !== undefined) {
    if (cap.variantMode !== 'one') fail(where, `unknown variantMode "${cap.variantMode}" (only "one")`);
    if ((cap.variants?.length ?? 0) < 2) fail(where, 'variantMode "one" needs at least two variants');
    if (cap.members) fail(where, 'variantMode "one" cannot be combined with members');
    if (cap.upstream && !cap.upstream.variant) fail(where, 'variantMode "one" with upstream needs upstream.variant');
  }
  if (cap.upstream?.variant && !cap.variants?.includes(cap.upstream.variant)) fail(where, `upstream.variant "${cap.upstream.variant}" is not in variants`);
  // A plugin is the files/ tree verbatim and all of it: nothing to fill in, adapt or choose.
  if (cap.plugin !== undefined) {
    if (cap.plugin !== true) fail(where, '"plugin" is either true or absent');
    if (!['agents', 'skill'].includes(cap.kind)) fail(where, `plugin needs kind agents or skill, not "${cap.kind}"`);
    for (const k of ['placeholders', 'variants', 'variantMode', 'upstream']) if (cap[k]) fail(where, `plugin cannot have "${k}"`);
  }
  if (!dirs.includes(cap.id)) fail(where, `no directory capabilities/${cap.id}/`);
}
for (const d of dirs) if (!ids.has(d)) fail(`capabilities/${d}`, 'directory has no catalog.json entry');

// ---- per capability --------------------------------------------------------

for (const cap of catalog.capabilities) {
  const dir = join(capsDir, cap.id);
  if (!existsSync(dir)) continue;
  const where = `capabilities/${cap.id}`;
  const filesDir = join(dir, 'files');
  const files = walk(filesDir);
  const rel = (p) => posix(relative(filesDir, p));
  let baseSettings = null; // set in the JSON loop, which walks files/ before variants/

  // CAPABILITY.md sections, in order
  const capMd = join(dir, 'CAPABILITY.md');
  if (!existsSync(capMd)) fail(where, 'missing CAPABILITY.md');
  else {
    const heads = [...readFileSync(capMd, 'utf8').matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
    const found = SECTIONS.filter((s) => heads.includes(s));
    if (found.length !== SECTIONS.length) fail(`${where}/CAPABILITY.md`, `missing sections: ${SECTIONS.filter((s) => !heads.includes(s)).join(', ')}`);
    else if (SECTIONS.some((s, i) => heads.filter((h) => SECTIONS.includes(h))[i] !== s)) fail(`${where}/CAPABILITY.md`, `sections out of order (want ${SECTIONS.join(' → ')})`);
  }

  // Exclusive variants (variantMode "one") may carry everything themselves, so
  // files/ is optional there. Layered variants only add, so files/ must exist.
  const exclusive = cap.variantMode === 'one';
  if (files.length === 0 && !exclusive) fail(where, 'files/ is empty or missing');

  // members: paths exist, and every file belongs to exactly one member, so pruning
  // a member can't leave its workflow or fragment behind
  if (cap.members) {
    const owned = new Map();
    for (const m of cap.members) {
      if (!m.id || !m.paths?.length) { fail(where, `member ${m.id ?? '?'} needs id and paths`); continue; }
      for (const p of m.paths) {
        const abs = join(filesDir, p);
        if (!existsSync(abs)) { fail(where, `member ${m.id}: ${p} does not exist under files/`); continue; }
        const covered = p.endsWith('/') ? files.filter((f) => rel(f).startsWith(p)) : [abs];
        for (const f of covered) {
          if (owned.has(f)) fail(where, `${rel(f)} belongs to members ${owned.get(f)} and ${m.id}`);
          owned.set(f, m.id);
        }
      }
    }
    for (const f of files) if (!owned.has(f)) fail(where, `${rel(f)} belongs to no member`);
  }

  // variants, each keyed by destination path. An exclusive variant may not shadow
  // files/: a target gets their union, and a silent override hides which copy wins.
  const variantFiles = walk(join(dir, 'variants'));
  // An undeclared variant would never be installed, nor offered.
  for (const d of existsSync(join(dir, 'variants')) ? readdirSync(join(dir, 'variants')) : []) {
    if (!cap.variants?.includes(d)) fail(where, `variants/${d}/ is not declared in variants`);
  }
  const trees = new Map();
  for (const f of variantFiles) {
    const [v, ...rest] = posix(relative(join(dir, 'variants'), f)).split('/');
    if (!trees.has(v)) trees.set(v, new Map());
    trees.get(v).set(rest.join('/'), f);
  }
  for (const v of cap.variants ?? []) {
    if (!existsSync(join(dir, 'variants', v))) { fail(where, `variant "${v}" has no variants/${v}/`); continue; }
    const tree = trees.get(v);
    if (exclusive && !tree) fail(where, `variant "${v}" is empty`);
    if (exclusive && tree) for (const f of files) if (tree.has(rel(f))) fail(where, `variants/${v}/${rel(f)} shadows files/${rel(f)}`);
  }

  if (cap.plugin) for (const f of files) if (!PLUGIN_FILE.test(rel(f))) fail(where, `plugin files/ may hold only .claude/agents/*.md and .claude/skills/, not ${rel(f)}`);

  // frontmatter on agents and skills, in files/ and every variant
  const destinations = [...files.map((f) => [rel(f), f]), ...[...trees.values()].flatMap((t) => [...t])];
  for (const [r, f] of destinations) {
    const at = `${where}/${posix(relative(dir, f))}`;
    if (/^\.claude\/agents\/[^/]+\.md$/.test(r)) {
      const fm = frontmatter(f);
      const stem = basename(r, '.md');
      if (!fm) fail(at, 'no frontmatter');
      else {
        if (fm.name !== stem) fail(at, `name "${fm.name}" must equal "${stem}"`);
        if (!fm.description) fail(at, 'missing description');
        else if (unquotedColon(fm)) fail(at, 'description holds ": " or " #" unquoted; wrap it in double quotes');
        if (cap.plugin && PLUGIN_IGNORED.test(fm.raw)) fail(at, 'plugin agents ignore permissionMode, hooks, mcpServers and initialPrompt');
      }
    }
    const sk = r.match(/^\.claude\/skills\/([^/]+)\/SKILL\.md$/);
    if (sk) {
      const fm = frontmatter(f);
      if (!fm) fail(at, 'no frontmatter');
      else {
        if (fm.name !== sk[1]) fail(at, `name "${fm.name}" must equal "${sk[1]}"`);
        if (!fm.description) fail(at, 'missing description');
        else if (unquotedColon(fm)) fail(at, 'description holds ": " or " #" unquoted; wrap it in double quotes');
      }
    }
  }

  // JSON parses; CLAUDE.md-style fragments are marked
  for (const f of [...files, ...variantFiles]) {
    const r = posix(relative(dir, f));
    if (f.endsWith('.json')) {
      let json;
      try { json = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { fail(`${where}/${r}`, `invalid JSON: ${e.message}`); }
      // A blanket script runner lets any project script skip the prompts its commands would get.
      for (const rule of json?.permissions?.allow ?? []) {
        const m = /^(?:Bash|PowerShell)(?:\((.*)\))?$/.exec(rule); // bare `Bash` allows everything
        if (m && blanketRunner(m[1] ?? '*')) fail(`${where}/${r}`, `blanket script runner "${rule}" in allow; allow scripts by name`);
      }
      if (r === 'files/.claude/settings.json') baseSettings = json;
      // A PowerShell(...) mirror of the base git/gh rules must be whole: one missing
      // force-form ask lets `git branch -D` through the PowerShell tool.
      const mine = Object.fromEntries(['allow', 'ask', 'deny'].map((k) => [k, gitGh(json?.permissions?.[k], 'PowerShell')]));
      if (variantFiles.includes(f) && baseSettings && Object.values(mine).some(Boolean)) {
        for (const k in mine) {
          if (mine[k] !== gitGh(baseSettings.permissions?.[k], 'Bash')) fail(`${where}/${r}`, `PowerShell git/gh ${k} rules must mirror the base Bash ones exactly`);
        }
      }
      // Invariant 12: a permissions-baseline fragment that allows git/gh in a shell tool
      // passes git-rules.mjs's cases there.
      for (const tool of ['Bash', 'PowerShell']) {
        if (cap.id !== 'permissions-baseline' || !gitGh(json?.permissions?.allow, tool)) continue;
        gitChecked.add(tool);
        for (const c of MUST_PROMPT) if (decide(json.permissions, tool, c) === 'allow') fail(`${where}/${r}`, `${tool} allows "${c}" without a prompt`);
        for (const c of MUST_ALLOW) if (decide(json.permissions, tool, c) !== 'allow') fail(`${where}/${r}`, `${tool} no longer allows "${c}"`);
      }
      // The same check for the base's Bash delete rules and other general commands.
      if (cap.id === 'permissions-baseline' && json?.permissions?.allow?.includes('Bash(rm:*)')) {
        deleteChecked = true;
        for (const c of [...DELETE_MUST_PROMPT, ...SHELL_MUST_PROMPT]) if (decide(json.permissions, 'Bash', c) === 'allow') fail(`${where}/${r}`, `Bash allows "${c}" without a prompt`);
        for (const c of [...DELETE_MUST_ALLOW, ...SHELL_MUST_ALLOW]) if (decide(json.permissions, 'Bash', c) !== 'allow') fail(`${where}/${r}`, `Bash no longer allows "${c}"`);
        for (const rule of EDIT_MUST_ASK) if (!json.permissions.ask?.includes(rule)) fail(`${where}/${r}`, `ask must include "${rule}"`);
      }
    }
    // Shipped workflows run in repos that never reviewed them: pin every action to a
    // full SHA (the trailing comment is the only place the version is written) and
    // scope the token, so a moved tag or a broad default can't change what runs.
    if (/(^|\/)\.github\/workflows\/[^/]+\.ya?ml$/.test(r)) {
      const yml = readFileSync(f, 'utf8');
      if (!/^permissions:/m.test(yml)) fail(`${where}/${r}`, 'workflow needs a top-level permissions: block');
      for (const [, ref] of yml.matchAll(/^\s*(?:-\s*)?uses:\s*(\S+.*)$/gm)) {
        if (ref.startsWith('./') || ref.startsWith('docker://')) continue;
        if (!/^[\w.-]+\/[\w./-]+@[0-9a-f]{40}\s+#\s*v\S+/.test(ref)) fail(`${where}/${r}`, `"uses: ${ref.trim()}" must pin a full SHA with a "# vX.Y.Z" comment`);
      }
      // A hung job otherwise runs for six hours on the target's Actions minutes.
      // A job that calls a reusable workflow (job-level uses:) can't set one.
      const jobs = yml.split(/^jobs:\s*$/m)[1]?.split(/^\S/m)[0] ?? '';
      for (const [, id, body] of jobs.matchAll(/^  ([\w-]+):\s*\n((?:(?!  \S).*\n?)*)/gm)) {
        if (!/^    timeout-minutes:/m.test(body) && !/^    uses:/m.test(body)) fail(`${where}/${r}`, `job "${id}" needs timeout-minutes`);
      }
    }
    if (/(^|\/)(CLAUDE|AGENTS)\.md$|(^|\/)\.claude\/README\.md$/.test(posix(relative(filesDir, f)))) {
      const t = readFileSync(f, 'utf8');
      if (!t.includes(`<!-- seed:${cap.id} -->`) || !t.includes(`<!-- /seed:${cap.id} -->`)) fail(`${where}/${r}`, `fragment must be wrapped in <!-- seed:${cap.id} --> … <!-- /seed:${cap.id} -->`);
    }
  }

  // placeholders: used ⊆ declared, declared ⊆ used. Vendored content is exempt
  // from the scan: it is copied verbatim and may hold unrelated {{ }} syntax.
  // upstream.variant narrows "vendored" to that one variant.
  const vendored = new Set(
    !cap.upstream ? [] :
    cap.upstream.variant ? trees.get(cap.upstream.variant)?.values() ?? [] :
    [...files, ...variantFiles]);
  const used = new Set();
  for (const f of [...files, ...variantFiles]) {
    if (vendored.has(f) || !TEXT.test(f)) continue;
    const text = readFileSync(f, 'utf8');
    for (const m of text.matchAll(PLACEHOLDER)) used.add(m[1]);
    for (const [bad] of text.matchAll(NOT_PLACEHOLDER)) fail(`${where}/${posix(relative(dir, f))}`, `"${bad}" is not a placeholder; placeholders are {{UPPER_SNAKE}}`);
  }
  const declared = new Set(cap.placeholders ?? []);
  for (const u of used) if (!declared.has(u)) fail(where, `uses {{${u}}} but does not declare it in placeholders`);
  for (const d of declared) if (!used.has(d)) fail(where, `declares placeholder ${d} but never uses it`);
  if (cap.upstream) {
    for (const k of ['repo', 'path', 'commit', 'license']) if (!cap.upstream[k]) fail(where, `upstream.${k} missing`);
    // The license travels with the work: each vendored SKILL.md keeps LICENSE beside it.
    if (![...vendored].some((f) => basename(f) === 'LICENSE')) fail(where, 'vendored content must ship the upstream LICENSE');
    for (const sk of vendored) if (basename(sk) === 'SKILL.md' && !vendored.has(join(dirname(sk), 'LICENSE'))) fail(where, `${posix(relative(dir, sk))} needs the upstream LICENSE beside it`);
  }
}
// A lost git allow list would otherwise skip invariant 12 silently.
for (const tool of ['Bash', 'PowerShell']) if (!gitChecked.has(tool)) fail('scripts/git-rules.mjs', `no shipped ${tool} git rules to check`);
if (!deleteChecked) fail('scripts/git-rules.mjs', 'no shipped Bash(rm:*) allow to check the delete cases against');

// ---- hook tests ------------------------------------------------------------

// A hook nobody watches fails silently, so hooks carry tests. They live beside
// files/, never in it, so they aren't copied into targets.
const tests = dirs.flatMap((d) => walk(join(capsDir, d, 'tests')).filter((f) => f.endsWith('.sh')));
for (const t of tests) {
  // A relative path with cwd: WSL's bash.exe, if it wins on PATH, can't open C:\ paths.
  const run = spawnSync('bash', [posix(relative(root, t))], { cwd: root, encoding: 'utf8' });
  if (run.error?.code === 'ENOENT') {
    console.warn(`! bash not found; skipped ${tests.length} hook test(s). CI runs them.`);
    break;
  }
  if (run.status !== 0) fail(posix(relative(root, t)), `failed:
${(run.stdout + run.stderr).trim()}`);
}

// ---- bootstrap -------------------------------------------------------------

const seedSkill = join(root, 'bootstrap', 'seed', 'SKILL.md');
const fm = existsSync(seedSkill) && frontmatter(seedSkill);
if (!fm || fm.name !== 'seed' || !fm.description) fail('bootstrap/seed/SKILL.md', 'needs frontmatter with name: seed and a description');

// ---- CATALOG.md ------------------------------------------------------------

const START = '<!-- catalog:start -->';
const END = '<!-- catalog:end -->';

function catalogTables() {
  return catalog.groups
    .map((g) => {
      const caps = catalog.capabilities.filter((c) => c.group === g);
      if (!caps.length) return '';
      const rows = caps.map((c) => {
        const members = c.members ? c.members.map((m) => `\`${m.id}\``).join(', ') : '—';
        const extra = [c.variants && `${c.variantMode === 'one' ? 'one of' : 'variants'}: ${c.variants.join(', ')}`, c.upstream && `vendored: ${c.upstream.repo}`, c.plugin && 'also a plugin'].filter(Boolean).join('; ');
        return `| [\`${c.id}\`](capabilities/${c.id}/CAPABILITY.md) | ${c.summary}${extra ? ` *(${extra})*` : ''} | ${members} |`;
      });
      return `### ${g}\n\n| Capability | What it does | Members |\n|---|---|---|\n${rows.join('\n')}\n`;
    })
    .filter(Boolean)
    .join('\n');
}

// Generated files are rewritten under --catalog-md and must already match otherwise.
const regenerate = process.argv.includes('--catalog-md');
function generated(file, wanted) {
  if (existsSync(file) && readFileSync(file, 'utf8') === wanted) return;
  if (!regenerate) return fail(posix(relative(root, file)), 'out of date with catalog.json; run node scripts/validate.mjs --catalog-md');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, wanted);
}

const catalogMd = join(root, 'CATALOG.md');
const current = existsSync(catalogMd) ? readFileSync(catalogMd, 'utf8') : '';
const s = current.indexOf(START), e = current.indexOf(END);
if (s < 0 || e < s) fail('CATALOG.md', `missing ${START} … ${END} markers`);
else {
  generated(catalogMd, `${current.slice(0, s + START.length)}\n\n${catalogTables()}\n${current.slice(e)}`);
  if (regenerate) console.log('CATALOG.md regenerated.');
}

// ---- marketplace -----------------------------------------------------------

// Generated, like CATALOG.md: each plugin is a capability's files/.claude, so the
// catalog is the only place a plugin is declared.
const plugins = catalog.capabilities.filter((c) => c.plugin);
// A marketplace left behind would keep serving plugins the catalog dropped.
if (!plugins.length && existsSync(join(root, '.claude-plugin', 'marketplace.json'))) fail('.claude-plugin/marketplace.json', 'no capability has "plugin": true; delete it');
if (plugins.length) {
  if (!(catalog.marketplace?.name && catalog.marketplace.owner?.name)) fail('catalog', 'plugin capabilities need marketplace.name and marketplace.owner.name');
  generated(join(root, '.claude-plugin', 'marketplace.json'), `${JSON.stringify({
    ...catalog.marketplace,
    plugins: plugins.map((c) => ({ name: c.id, source: `./capabilities/${c.id}/files/.claude`, description: c.summary, category: c.group })),
  }, null, 2)}\n`);

  // The CLI knows the manifest schema better than we do; use it when it's here.
  // A marketplace run doesn't open plugin directories, so each plugin gets its own.
  // A missing or too-old CLI is a warning: CI has none, so it can't be the gate.
  const probe = spawnSync('claude', ['plugin', 'validate', '--help'], { encoding: 'utf8' });
  if (probe.error || !probe.stdout?.includes('--strict')) {
    console.warn('! claude missing or without `plugin validate --strict`; skipped it.');
  } else {
    const run = promisify(execFile);
    const targets = ['.', ...plugins.map((c) => `capabilities/${c.id}/files/.claude`)];
    await Promise.all(targets.map((t) => run('claude', ['plugin', 'validate', t, '--strict'], { cwd: root })
      .catch((e) => fail(`claude plugin validate ${t}`, `${e.stdout ?? ''}${e.stderr ?? ''}`.trim() || e.message))));
  }
}

// ---- report ----------------------------------------------------------------

if (errors.length) {
  console.error(errors.map((x) => `✗ ${x}`).join('\n'));
  console.error(`\n${errors.length} problem(s).`);
  process.exit(1);
}
console.log(`✓ ${catalog.capabilities.length} capabilities valid.`);
