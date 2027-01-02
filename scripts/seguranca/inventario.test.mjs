import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { LOCKFILES, lerNpm, lerToml, gerarInventario, gravarTemporario } from './inventario.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('npm ignora workspaces e links e explicita licença ausente', () => {
  const itens = lerNpm(JSON.stringify({ lockfileVersion: 3, packages: {
    '': {}, 'apps/web': {}, 'node_modules/local': { link: true },
    'node_modules/@escopo/lib': { version: '1.2.3', license: 'MIT', resolved: 'https://usuario:senha@exemplo.invalid/a' },
    'node_modules/a/node_modules/b': { version: '2.0.0' },
  } }));
  assert.deepEqual(itens, [
    { nome: '@escopo/lib', versao: '1.2.3', origemSha256: createHash('sha256').update('https://exemplo.invalid/a').digest('hex'), commitGit: null, licenca: { estado: 'DECLARADA', valor: 'MIT' } },
    { nome: 'b', versao: '2.0.0', origemSha256: null, commitGit: null, licenca: { estado: 'DESCONHECIDA', valor: null } },
  ]);
  assert.doesNotMatch(JSON.stringify(itens), /https|senha|node_modules/);
});

test('npm ignora binário opcional de outro sistema no inventário do alvo', () => {
  const itens = lerNpm(JSON.stringify({ lockfileVersion: 3, packages: {
    'node_modules/linux-only': { version: '1.0.0', license: 'LGPL-3.0-or-later', optional: true, os: ['linux'] },
    'node_modules/windows-only': { version: '1.0.0', license: 'MIT', optional: true, os: ['win32'] },
    'node_modules/common': { version: '1.0.0', license: 'MIT' },
  } }), { targetOs: 'win32' });
  assert.deepEqual(itens.map(item => item.nome), ['windows-only', 'common']);
});

test('npm ignora binário opcional de outra arquitetura no inventário do alvo', () => {
  const itens = lerNpm(JSON.stringify({ lockfileVersion: 3, packages: {
    'node_modules/arm-only': { version: '1.0.0', license: 'LGPL-3.0-or-later', optional: true, cpu: ['arm64'] },
    'node_modules/x64-only': { version: '1.0.0', license: 'MIT', optional: true, cpu: ['x64'] },
    'node_modules/common': { version: '1.0.0', license: 'MIT' },
  } }), { targetCpu: 'x64' });
  assert.deepEqual(itens.map(item => item.nome), ['x64-only', 'common']);
});

test('rejeita formatos npm e identificadores inválidos', () => {
  assert.throws(() => lerNpm('{"lockfileVersion":1}'));
  assert.throws(() => lerNpm('{"lockfileVersion":3,"packages":{"node_modules/a":{"version":"../x"}}}'));
});

test('TOML extrai somente campos declarados e não expõe origem', () => {
  const toml = '[[package]]\nname = "abc"\nversion = "1.0.0"\nsource = { registry = "https://segredo.invalid" }\nlicense = "MIT OR Apache-2.0"\n[[package]]\nname = "def"\nversion = "2.0.0"\n';
  for (const tipo of ['pypi', 'cargo']) {
    const itens = lerToml(toml, tipo);
    assert.equal(itens[0].licenca.valor, 'MIT OR Apache-2.0');
    assert.equal(itens[1].licenca.estado, 'DESCONHECIDA');
    assert.doesNotMatch(JSON.stringify(itens), /segredo|https/);
  }
  assert.throws(() => lerToml('[[package]]\nname = "abc"\n', 'cargo'));
  assert.throws(() => lerToml('[[package]]\nname = "a"\nname = "b"\nversion = "1"', 'cargo'));
});

test('uv resolve licenças somente para versões Python catalogadas', () => {
  const itens = lerToml(
    '[[package]]\nname = "fastapi"\nversion = "0.170.9"\n'
      + '[[package]]\nname = "pillow"\nversion = "13.1.0"\n'
      + '[[package]]\nname = "psycopg"\nversion = "3.2.3"\n'
      + '[[package]]\nname = "pacote-novo"\nversion = "1.0.0"\n',
    'pypi',
  );
  assert.deepEqual(itens.map((item) => item.licenca), [
    { estado: 'DECLARADA', valor: 'MIT' },
    { estado: 'DECLARADA', valor: 'MIT-CMU' },
    { estado: 'DECLARADA', valor: 'LGPL-3.0-only' },
    { estado: 'DESCONHECIDA', valor: null },
  ]);
});

test('npm resolve somente licenças de versões catalogadas sem campo declarativo', () => {
  const itens = lerNpm(JSON.stringify({
    lockfileVersion: 3,
    packages: {
      '': {},
      'node_modules/jstat': { name: 'jstat', version: '1.9.6', license: null },
      'node_modules/union': { name: 'union', version: '0.5.0' },
      'node_modules/pacote-novo': { name: 'pacote-novo', version: '1.0.0' },
    },
  }));
  assert.deepEqual(itens.map(item => item.licenca), [
    { estado: 'DECLARADA', valor: 'MIT' },
    { estado: 'DECLARADA', valor: 'MIT' },
    { estado: 'DESCONHECIDA', valor: null },
  ]);
});

test('npm usa somente seleção permissiva catalogada para versão exata', () => {
  const itens = lerNpm(JSON.stringify({
    lockfileVersion: 3,
    packages: {
      '': {},
      'node_modules/jszip': { name: 'jszip', version: '3.10.2', license: 'MIT OR GPL-3.0-or-later' },
      'node_modules/jszip-outro': { name: 'jszip', version: '3.10.1', license: 'MIT OR GPL-3.0-or-later' },
      'node_modules/pacote-novo': { name: 'pacote-novo', version: '3.10.2', license: 'MIT OR GPL-3.0-or-later' },
    },
  }));
  assert.deepEqual(itens.map((item) => item.licenca), [
    { estado: 'DECLARADA', valor: 'MIT' },
    { estado: 'DECLARADA', valor: 'MIT' },
    { estado: 'DECLARADA', valor: 'MIT OR GPL-3.0-or-later' },
  ]);
});

test('npm não deixa seleção catalogada mascarar declaração incompatível', () => {
  const licencas = [
    'GPL-3.0-only',
    'LGPL-3.0-only',
    'BlueOak-1.0.0',
    'WTFPL',
    'Apache-2.0 OR GPL-3.0-only',
  ];
  const itens = lerNpm(JSON.stringify({
    lockfileVersion: 3,
    packages: Object.fromEntries([
      ['', {}],
      ...licencas.map((license, index) => [
        `node_modules/jszip-${index}`,
        { name: 'jszip', version: '3.10.2', license },
      ]),
    ]),
  }));
  assert.deepEqual(itens.map((item) => item.licenca.valor), licencas);
});

test('npm não aplica seleção a versão não catalogada do mesmo pacote', () => {
  const [item] = lerNpm(JSON.stringify({
    lockfileVersion: 3,
    packages: {
      '': {},
      'node_modules/jszip': { name: 'jszip', version: '3.10.3', license: 'MIT OR GPL-3.0-only' },
    },
  }));
  assert.deepEqual(item.licenca, { estado: 'DECLARADA', valor: 'MIT OR GPL-3.0-only' });
});

test('licenças ausentes ou com URL são desconhecidas', () => {
  const itens = lerNpm(JSON.stringify({ lockfileVersion: 2, packages: {
    'node_modules/a': { version: '1', license: 'https://usuario:senha@host' },
    'node_modules/b': { version: '2', license: 'UNLICENSED' },
  } }));
  assert.ok(itens.every(i => i.licenca.estado === 'DESCONHECIDA' && i.licenca.valor === null));
});

test('lockfiles reais têm digests corretos e resultado determinístico', async () => {
  const a = await gerarInventario(raiz);
  const b = await gerarInventario(raiz);
  assert.deepEqual(a, b);
  assert.equal(a.fontes.length, LOCKFILES.length);
  for (const [i, fonte] of a.fontes.entries()) {
    const bytes = await readFile(path.join(raiz, LOCKFILES[i]));
    assert.equal(fonte.sha256, createHash('sha256').update(bytes).digest('hex'));
    assert.ok(fonte.componentes.length > 0);
    assert.deepEqual(Object.keys(fonte).sort(), ['componentes', 'id', 'sha256']);
    for (const item of fonte.componentes) {
      assert.deepEqual(Object.keys(item).sort(), ['commitGit', 'licenca', 'nome', 'origemSha256', 'versao']);
      assert.ok(item.origemSha256 === null || /^[a-f0-9]{64}$/.test(item.origemSha256));
    }
  }
});

test('CLI emite JSON e rejeita argumentos desconhecidos', () => {
  const cli = path.join(raiz, 'scripts/seguranca/inventario.mjs');
  const ok = spawnSync(process.execPath, [cli], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  assert.equal(ok.status, 0, ok.stderr);
  assert.equal(JSON.parse(ok.stdout).versao, 1);
  const erro = spawnSync(process.execPath, [cli, '--invalido'], { encoding: 'utf8' });
  assert.equal(erro.status, 1);
  assert.equal(erro.stdout, '');
});


test('origens são sanitizadas e formatos TOML alternativos falham', () => {
  const hash = createHash('sha256').update('https://exemplo.invalid/a').digest('hex');
  const uv = lerToml('[[package]]\nname = "a"\nversion = "1"\nsource = { registry = "https://u:p@exemplo.invalid/a?q=segredo#frag" }\n', 'pypi');
  const cargo = lerToml('[[package]]\nname = "a"\nversion = "1"\nsource = "registry+https://u:p@exemplo.invalid/a?q=segredo#frag"\n', 'cargo');
  assert.equal(uv[0].origemSha256, hash);
  assert.equal(cargo[0].origemSha256, hash);
  assert.throws(() => lerToml('[[package]]\nname = "a"\nversion = "1"\n[["package"]]\nname = "b"\nversion = "2"', 'cargo'));
  assert.throws(() => lerToml('[[package]]\nname = "a"\nversion = "1"\nsource = { invalid = "x" }', 'pypi'));
});
test('Git preserva somente commit completo de origem Git explícita', () => {
  const sha = 'a'.repeat(40);
  const urls = [
    'git+https://usuario:senha@exemplo.invalid/repo?q=segredo#' + sha,
    'git+https://exemplo.invalid/repo#main',
    'https://exemplo.invalid/repo#' + sha,
    'git+https://exemplo.invalid/repo#' + sha + 'extra',
  ];
  const packages = Object.fromEntries(urls.map((resolved, i) => ['node_modules/p' + i, { version: '1', resolved }]));
  const itens = lerNpm(JSON.stringify({ lockfileVersion: 3, packages }));
  assert.deepEqual(itens.map(i => i.commitGit), [sha, null, null, null]);
  assert.doesNotMatch(JSON.stringify(itens), /https|senha|segredo|usuario|exemplo/);
  const cargo = lerToml('[[package]]\nname = "a"\nversion = "1"\nsource = "git+https://exemplo.invalid/repo#' + sha + '"', 'cargo');
  assert.equal(cargo[0].commitGit, sha);
});

test('licenças arbitrárias e expressões inválidas não são ecoadas', () => {
  for (const license of ['texto secreto', 'MIT OR segredo', 'MIT WITH desconhecida', 'MIT OR ', 'GPL']) {
    const item = lerNpm(JSON.stringify({ lockfileVersion: 3, packages: { 'node_modules/a': { version: '1', license } } }))[0];
    assert.deepEqual(item.licenca, { estado: 'DESCONHECIDA', valor: null });
  }
  const mixed = lerNpm(JSON.stringify({ lockfileVersion: 3, packages: {
    'node_modules/a': { version: '1', license: 'MIT AND ISC OR MIT' },
  } }))[0];
  assert.deepEqual(mixed.licenca, { estado: 'DECLARADA', valor: 'MIT AND ISC OR MIT' });
});
