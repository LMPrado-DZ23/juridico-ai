import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { forbidden, reachableFrom, packageName, validatePolicy, addedExceptions } from './frontend-quality-policy.mjs';

test('bloqueia segredos, artefatos e cópias temporárias', () => {
  for (const file of ['apps/web/.env', 'apps/web/.env.production', 'apps/web/src/a.ts.bak', 'apps/web/cert.key', 'apps/web/dist/app.js', 'apps/web/node_modules/x/index.js']) {
    assert.equal(forbidden(file), true, file);
  }
  for (const file of ['apps/web/.env.example', 'apps/web/src/types/key.ts', 'apps/web/public/logo.svg']) {
    assert.equal(forbidden(file), false, file);
  }
});

test('percorre imports transitivos, ciclos e raízes de carregamento dinâmico', () => {
  const edges = new Map([['route', ['lazy']], ['lazy', ['shared']], ['shared', ['route']], ['orphan', ['unused']]]);
  assert.deepEqual([...reachableFrom(['route'], edges)].sort(), ['lazy', 'route', 'shared']);
  assert.equal(reachableFrom(['route', 'orphan'], edges).has('unused'), true);
});

test('normaliza subpaths de pacotes com e sem escopo', () => {
  assert.equal(packageName('@tanstack/react-router/link'), '@tanstack/react-router');
  assert.equal(packageName('react/jsx-runtime'), 'react');
});

test('rejeita justificativas vazias e expansão em cada seção', () => {
  const empty = { files: {}, dependencies: {}, tooling: {}, imports: {} };
  for (const section of Object.keys(empty)) {
    const policy = structuredClone(empty);
    policy[section].novo = ' ';
    assert.ok(validatePolicy(policy).some((e) => e.includes('justificativa inválida')));
    policy[section].novo = 'Justificativa específica para o consumidor legado.';
    assert.ok(addedExceptions(policy, empty).some((e) => e.includes(section + '/novo')));
  }
  assert.ok(validatePolicy({ ...empty, imports: [] }).length);
});

test('o comando detecta regressões em um repositório sintético', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dz23-quality-'));
  const here = path.dirname(fileURLToPath(import.meta.url));
  const write = (name, value) => {
    const target = path.join(root, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, value);
  };
  try {
    execFileSync('git', ['init', '--quiet', root]);
    for (const name of ['frontend-quality.mjs', 'frontend-quality-policy.mjs']) {
      write('scripts/' + name, fs.readFileSync(path.join(here, name)));
    }
    const empty = { files: {}, dependencies: {}, tooling: {}, imports: {} };
    const baseline = (value) => write('scripts/frontend-quality-baseline.json', JSON.stringify(value));
    baseline(empty);
    write('.gitignore', 'node_modules/\n');
    write('apps/web/package.json', '{"dependencies":{"react":"*"}}');
    write('apps/web/src/routes/index.ts', 'export const load = () => import("../lazy"); export const plugins = import.meta.glob("../plugins/*.ts");');
    write('apps/web/src/lazy.ts', 'import "react";');
    write('apps/web/src/plugins/example.ts', 'export const plugin = true;');
    const require = createRequire(path.resolve(here, '../apps/web/package.json'));
    const typescript = path.dirname(require.resolve('typescript/package.json'));
    const fixtureModules = path.join(root, 'apps/web/node_modules');
    fs.mkdirSync(fixtureModules, { recursive: true });
    fs.symlinkSync(typescript, path.join(fixtureModules, 'typescript'), 'junction');
    // A referência sintética permite testar a comparação sem alterar o repositório do projeto.
    execFileSync('git', ['add', 'scripts/frontend-quality-baseline.json'], { cwd: root });
    execFileSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
      'commit', '--quiet', '-m', 'baseline sintética'], { cwd: root });
    const run = () => spawnSync(process.execPath, ['scripts/frontend-quality.mjs', '--base=HEAD'], { cwd: root, encoding: 'utf8' });
    assert.equal(run().status, 0);
    write('apps/web/src/routes/missing.ts', 'import "../missing";');
    let failure = run();
    assert.equal(failure.status, 1);
    assert.ok(failure.stderr.includes('import local não resolvido'), failure.stderr);
    const expanded = structuredClone(empty);
    expanded.imports['src/routes/missing.ts -> ../missing'] = 'Exceção legada em revisão de consumidores.';
    baseline(expanded);
    failure = run();
    assert.equal(failure.status, 1);
    assert.ok(failure.stderr.includes('expansão de exceção'), failure.stderr);
    expanded.imports['src/routes/missing.ts -> ../missing'] = '';
    baseline(expanded);
    assert.ok(run().stderr.includes('justificativa inválida'));
    baseline(empty);
    fs.unlinkSync(path.join(root, 'apps/web/src/routes/missing.ts'));
    write('apps/web/src/orphan.ts', 'export const orphan = true;');
    write('apps/web/.env.production', 'SYNTHETIC=1');
    write('apps/web/package.json', '{"dependencies":{"react":"*","unused-package":"*"}}');
    write('apps/web/src/routes/dynamic.ts', 'export const load = (name) => import(name);');
    failure = run();
    assert.equal(failure.status, 1, failure.stderr);
    for (const expected of ['src/orphan.ts', '.env.production', 'unused-package', 'importação dinâmica']) {
      assert.ok(failure.stderr.includes(expected), failure.stderr);
    }
    fs.unlinkSync(path.join(root, 'apps/web/src/orphan.ts'));
    fs.unlinkSync(path.join(root, 'apps/web/.env.production'));
    fs.unlinkSync(path.join(root, 'apps/web/src/routes/dynamic.ts'));
    write('apps/web/package.json', '{"dependencies":{"react":"*"}}');
    write('apps/web/src/routes/missing.ts', 'import "../missing";');
    expanded.imports['src/routes/missing.ts -> ../missing'] = 'Referência legada preservada para revisão do consumidor.';
    baseline(expanded);
    execFileSync('git', ['add', 'scripts/frontend-quality-baseline.json'], { cwd: root });
    execFileSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
      'commit', '--quiet', '-m', 'exceção sintética aprovada'], { cwd: root });
    assert.equal(run().status, 0, run().stderr);
    write('apps/web/src/missing.ts', 'export const resolved = true;');
    failure = run();
    assert.equal(failure.status, 1);
    assert.ok(failure.stderr.includes('exceção sem ocorrência'), failure.stderr);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
