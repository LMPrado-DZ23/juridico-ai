import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { forbidden, reachableFrom, packageName, validatePolicy, addedExceptions } from './frontend-quality-policy.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const web = 'apps/web/';
const require = createRequire(path.join(root, web, 'package.json'));
const ts = require('typescript');
const source = /\.[cm]?[jt]sx?$/;
const files = [...new Set(execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean))];
const exists = (f) => fs.existsSync(path.join(root, f)) && fs.statSync(path.join(root, f)).isFile();
const manifest = JSON.parse(fs.readFileSync(path.join(root, web, 'package.json'), 'utf8'));
const policy = JSON.parse(fs.readFileSync(path.join(root, 'scripts/frontend-quality-baseline.json'), 'utf8'));

// A referência deve existir localmente. Sem baseline no Git, somente o bootstrap fixado é aceito.
const requestedBase = process.argv.find((arg) => arg.startsWith('--base='))?.slice(7)
  ?? process.env.FRONTEND_QUALITY_BASE;
function git(args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}
let basePolicy;
try {
  // Em CI, comparar HEAD consigo mesmo esconderia a expansão já commitada.
  const event = process.env.GITHUB_EVENT_PATH
    ? JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')) : null;
  const baseArg = requestedBase ?? (event?.pull_request?.base?.sha ||
    (event?.before && !/^0+$/.test(event.before) ? event.before : null)) ??
    (process.env.CI ? null : 'HEAD');
  if (!baseArg) throw new Error('informe --base ou FRONTEND_QUALITY_BASE com uma referência Git anterior');
  const sha = git(['rev-parse', '--verify', '--end-of-options', baseArg + '^{commit}']);
  const entry = git(['ls-tree', sha, '--', 'scripts/frontend-quality-baseline.json']);
  if (entry) basePolicy = JSON.parse(git(['show', sha + ':scripts/frontend-quality-baseline.json']));
  else {
    const digest = createHash('sha256').update(JSON.stringify(policy)).digest('hex');
    if (digest !== "0b15382644a9e4a360e9e7beede13982100421dd947c55f0dc92055b0582e983") throw new Error('baseline ausente na referência Git e bootstrap divergente');
    basePolicy = policy;
  }
  const errors = [...validatePolicy(basePolicy), ...validatePolicy(policy), ...addedExceptions(policy, basePolicy)];
  if (errors.length) throw new Error(errors.join('\n'));
} catch (error) {
  console.error('Política Git inválida: ' + error.message);
  process.exit(1);
}

// Git inventory includes tracked ignored files as well as new, non-ignored files.
const violations = files.filter((f) => f.startsWith(web) && exists(f) && forbidden(f)).map((f) => `arquivo proibido: ${f}`);
const allFiles = new Set(files.filter(exists));
const inventory = new Set(files.filter((f) => f.startsWith(web) && exists(f)));
const modules = [...inventory].filter((f) => source.test(f));
const edges = new Map();
const used = new Set();
const imports = new Map();
const unresolved = new Set();
function resolve(from, spec) {
  const clean = spec.split(/[?#]/, 1)[0];
  let base;
  if (clean.startsWith('@/')) base = web + 'src/' + clean.slice(2);
  else if (clean.startsWith('.')) base = path.posix.normalize(path.posix.join(path.posix.dirname(from), clean));
  else return [];
  const candidates = [base, ...['.ts', '.tsx', '.js', '.jsx', '.mts', '.cts', '.mjs', '.cjs', '.json', '.css',
    '/index.ts', '/index.tsx', '/index.js', '/index.jsx'].map((ext) => base + ext)];
  if (/\.[cm]?jsx?$/.test(base)) {
    const stem = base.replace(/\.[cm]?jsx?$/, '');
    candidates.push(...['.ts', '.tsx', '.mts', '.cts'].map((ext) => stem + ext));
  }
  return candidates.filter((f) => allFiles.has(f)).slice(0, 1);
}
for (const f of inventory) {
  if (f.endsWith('.css')) {
    const css = fs.readFileSync(path.join(root, f), 'utf8');
    for (const match of css.matchAll(/@(?:import|plugin)\s+["']([^"']+)["']/g)) {
      if (!match[1].startsWith('.')) used.add(packageName(match[1]));
    }
  }
}
for (const f of modules) {
  const ast = ts.createSourceFile(f, fs.readFileSync(path.join(root, f), 'utf8'), ts.ScriptTarget.Latest, true);
  const links = new Set();
  const packages = new Set();
  imports.set(f, packages);
  const add = (s) => {
    if (s.startsWith('.') || s.startsWith('@/')) {
      const resolved = resolve(f, s);
      if (!resolved.length) {
        const key = f.slice(web.length) + ' -> ' + s;
        unresolved.add(key);
        if (!Object.hasOwn(policy.imports, key)) violations.push('import local não resolvido: ' + key);
      }
      resolved.forEach((v) => links.add(v));
    }
    else if (!s.startsWith('node:') && !s.startsWith('/') && !s.startsWith('virtual:')) packages.add(packageName(s));
  };
  const visit = (n) => {
    if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteralLike(n.moduleSpecifier)) add(n.moduleSpecifier.text);
    if (ts.isImportTypeNode(n) && ts.isLiteralTypeNode(n.argument) && ts.isStringLiteralLike(n.argument.literal)) add(n.argument.literal.text);
    if (ts.isExternalModuleReference(n) && n.expression && ts.isStringLiteralLike(n.expression)) add(n.expression.text);
    if (ts.isCallExpression(n) && (n.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(n.expression) && n.expression.text === 'require'))) {
      if (n.arguments[0] && ts.isStringLiteralLike(n.arguments[0])) add(n.arguments[0].text);
      else violations.push(`importação dinâmica não resolvida: ${f}:${ast.getLineAndCharacterOfPosition(n.getStart(ast)).line + 1}`);
    }
    if (ts.isCallExpression(n) && /^import\.meta\.glob(?:Eager)?$/.test(n.expression.getText(ast))) {
      const patterns = n.arguments[0] && (ts.isArrayLiteralExpression(n.arguments[0]) ? n.arguments[0].elements : [n.arguments[0]]);
      if (!patterns || patterns.some((p) => !ts.isStringLiteralLike(p))) {
        violations.push(`glob dinâmico não resolvido: ${f}`);
      } else for (const p of patterns) {
        const pattern = p.text.startsWith('@/') ? web + 'src/' + p.text.slice(2) : path.posix.normalize(path.posix.join(path.posix.dirname(f), p.text));
        if (p.text.startsWith('!')) { violations.push(`glob negativo requer revisão: ${f}`); continue; }
        modules.filter((v) => path.matchesGlob(v, pattern)).forEach((v) => links.add(v));
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(ast);
  edges.set(f, links);
}
// File-based routes and framework entry points are roots. Generated route tree is not a consumer proof.
const roots = modules.filter((f) => f.startsWith(web + 'src/routes/') || /^apps\/web\/src\/(router\.tsx|server\.ts|start\.ts)$/.test(f));
const reachable = reachableFrom(roots, edges);
for (const [file, packages] of imports) {
  if (reachable.has(file) || !file.startsWith(web + 'src/')) {
    for (const dependency of packages) used.add(dependency);
  }
}
const unusedFiles = modules.filter((f) => f.startsWith(web + 'src/') && !reachable.has(f) && !f.endsWith('/routeTree.gen.ts')).map((f) => f.slice(web.length)).sort();
const declared = Object.keys({ ...manifest.dependencies, ...manifest.devDependencies });
// CLI, config-driven plugins and framework tooling need an explicit reviewed rationale.
const unusedDeps = declared.filter((d) => !used.has(d) && !Object.hasOwn(policy.tooling, d)).sort();
const toolingCandidates = declared.filter((d) => !used.has(d) && !Object.hasOwn(policy.dependencies, d)).sort();
for (const [section, active] of [
  ['files', unusedFiles], ['dependencies', unusedDeps], ['tooling', toolingCandidates], ['imports', [...unresolved]],
]) {
  for (const key of Object.keys(policy[section])) {
    if (!active.includes(key)) violations.push('exceção sem ocorrência: ' + section + '/' + key);
  }
}
for (const f of unusedFiles) if (!Object.hasOwn(policy.files, f)) violations.push(`código sem consumidor de execução: ${f}`);
for (const d of unusedDeps) if (!Object.hasOwn(policy.dependencies, d)) violations.push(`dependência sem uso detectado: ${d}`);
if (process.argv.includes('--inventory')) {
  process.stdout.write(JSON.stringify({ files: unusedFiles, dependencies: unusedDeps, unresolvedImports: violations.filter((v) => v.startsWith('import local não resolvido: ')), toolingCandidates: declared.filter((d) => !used.has(d)).sort() }, null, 2) + '\n');
} else {
  for (const v of violations) console.error(v);
  console.log(`Frontend: ${modules.length} módulos, ${reachable.size} alcançáveis, ${unusedFiles.length} sem consumidor de execução, ${unusedDeps.length} dependências sem importação detectada; ${violations.length} violações.`);
  if (violations.length) process.exitCode = 1;
}
