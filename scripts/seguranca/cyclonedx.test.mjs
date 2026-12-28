import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { gerarCycloneDx } from './cyclonedx.mjs';

const conhecido = valor => ({ estado: 'DECLARADA', valor });
const desconhecido = { estado: 'DESCONHECIDA', valor: null };
const inventario = () => ({ formato: 'dz23-inventario-lockfiles', versao: 1, fontes: [
  { id: 'npm-raiz', sha256: 'a'.repeat(64), componentes: [
    { nome: '@a/lib', versao: '1.0', origemSha256: 'd'.repeat(64), licenca: conhecido('MIT') },
    { nome: 'sem', versao: '2', licenca: desconhecido },
    { nome: '@a/lib', versao: '1.0', origemSha256: 'd'.repeat(64), licenca: conhecido('MIT') },
  ] },
  { id: 'npm-web', sha256: 'b'.repeat(64), componentes: [
    { nome: '@a/lib', versao: '1.0', origemSha256: 'd'.repeat(64), licenca: conhecido('Apache-2.0') },
  ] },
  { id: 'cargo', sha256: 'c'.repeat(64), componentes: [
    { nome: 'sem', versao: '2', licenca: desconhecido },
  ] },
] });

test('estrutura CycloneDX 1.5, referências únicas e licenças textuais', () => {
  const bom = gerarCycloneDx(inventario());
  assert.equal(bom.bomFormat, 'CycloneDX');
  assert.equal(bom.specVersion, '1.5');
  assert.equal(bom.version, 1);
  assert.equal(bom.components.length, 3);
  assert.equal(new Set(bom.components.map(c => c['bom-ref'])).size, 3);
  const lib = bom.components.find(c => c.name === '@a/lib');
  assert.equal(lib.type, 'library');
  assert.equal(lib.licenses, undefined);
  assert.ok(lib.properties.some(p => p.value === 'CONFLITANTE'));
  assert.equal(lib.properties.filter(p => p.name === 'dz23:licenca:declaracao').length, 2);
  assert.deepEqual(lib.properties.filter(p => p.name === 'dz23:lockfile:fonte').map(p => JSON.parse(p.value)), [
    { id: 'npm-raiz', sha256: 'a'.repeat(64) }, { id: 'npm-web', sha256: 'b'.repeat(64) },
  ]);
  for (const c of bom.components.filter(c => c.name === 'sem')) {
    assert.equal(c.licenses, undefined);
    assert.ok(c.properties.some(p => p.value === 'DESCONHECIDA'));
  }
});

test('ordem de fontes e componentes não altera a saída', () => {
  const a = inventario(), b = inventario();
  b.fontes.reverse();
  for (const fonte of b.fontes) fonte.componentes.reverse();
  assert.equal(JSON.stringify(gerarCycloneDx(a)), JSON.stringify(gerarCycloneDx(b)));
});

test('rejeita identificadores e fontes inválidos e omite licenças com URLs', () => {
  const a = inventario();
  a.fontes[0].componentes[0].nome = '../segredo';
  assert.throws(() => gerarCycloneDx(a));
  const b = inventario();
  b.fontes[0].sha256 = 'https://exemplo.invalid';
  assert.throws(() => gerarCycloneDx(b));
  const c = inventario();
  c.fontes[0].componentes[0].licenca = conhecido('https://exemplo.invalid');
  c.fontes[0].componentes[2].licenca = desconhecido;
  const json = JSON.stringify(gerarCycloneDx(c));
  assert.doesNotMatch(json, /https|exemplo\.invalid|\"id\":/);
  assert.ok(gerarCycloneDx(c).components.find(x => x.name === '@a/lib').properties.some(p => p.value === 'DESCONHECIDA'));
});

test('CLI exporta lockfiles reais e rejeita argumentos inválidos', () => {
  const cli = fileURLToPath(new URL('./cyclonedx.mjs', import.meta.url));
  const executar = args => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  const ok = executar([]);
  assert.equal(ok.status, 0, ok.stderr);
  const bom = JSON.parse(ok.stdout);
  assert.equal(bom.specVersion, '1.5');
  assert.ok(bom.components.length > 0);
  assert.equal(executar([]).stdout, ok.stdout);
  const erro = executar(['--invalido']);
  assert.equal(erro.status, 1);
  assert.equal(erro.stdout, '');
});

test('saída temporária é exclusiva e não substitui arquivo existente', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dz23-cyclonedx-'));
  try {
    const cli = fileURLToPath(new URL('./cyclonedx.mjs', import.meta.url));
    const destino = path.join(dir, 'bom.json');
    const executar = () => spawnSync(process.execPath, [cli, '--saida', destino], { encoding: 'utf8' });
    const resultado = executar();
    assert.equal(resultado.status, 0, resultado.stderr);
    assert.equal(resultado.stdout, '');
    const original = await readFile(destino, 'utf8');
    assert.equal(JSON.parse(original).specVersion, '1.5');
    assert.equal(executar().status, 1);
    assert.equal(await readFile(destino, 'utf8'), original);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("vincula o documento ao SHA exato quando informado", () => {
  const inventario = { formato:"dz23-inventario-lockfiles", versao:1, fontes:[] };
  const sha = "a".repeat(40);
  assert.equal(gerarCycloneDx(inventario, { sha }).metadata.properties[0].value, sha);
  for (const invalido of ["", "A".repeat(40), "a".repeat(39), null])
    assert.throws(() => gerarCycloneDx(inventario, { sha:invalido }));
});

test("origens distintas ou desconhecidas permanecem separadas", () => {
  const a = inventario();
  a.fontes[1].componentes[0].origemSha256 = "e".repeat(64);
  assert.equal(gerarCycloneDx(a).components.filter(c => c.name === "@a/lib").length, 2);
  a.fontes[1].componentes[0].origemSha256 = "invalida";
  assert.throws(() => gerarCycloneDx(a));
});

test('commit separa revisões e rejeita valores não hexadecimais', () => {
  const a = inventario();
  a.fontes[0].componentes[0].commitGit = 'a'.repeat(40);
  const bom = gerarCycloneDx(a);
  assert.equal(bom.components.filter(c => c.name === '@a/lib').length, 2);
  assert.ok(bom.components.some(c => c.properties.some(p => p.name === 'dz23:git:commit' && p.value === 'a'.repeat(40))));
  a.fontes[0].componentes[0].commitGit = 'main';
  assert.throws(() => gerarCycloneDx(a));
});

test('exportador revalida licença e não ecoa texto arbitrário', () => {
  const a = inventario();
  a.fontes[0].componentes[0].licenca = conhecido('segredo interno');
  const json = JSON.stringify(gerarCycloneDx(a));
  assert.doesNotMatch(json, /segredo interno/);
  a.fontes[0].componentes[0].licenca = conhecido('MIT OR Apache-2.0');
  const lib = gerarCycloneDx(a).components.find(c => c.name === '@a/lib');
  assert.ok(lib.properties.some(p => p.value.includes('MIT OR Apache-2.0')));
});
