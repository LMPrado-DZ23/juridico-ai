import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

test('SBOM CycloneDX é produzido e contém componentes dos lockfiles', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dz23-sbom-'));
  const arquivo = join(dir, 'bom.json');
  try {
    const resultado = spawnSync(process.execPath, ['scripts/seguranca/sbom.mjs', '--saida', arquivo], { encoding: 'utf8' });
    assert.equal(resultado.status, 0, resultado.stderr);
    const bom = JSON.parse(readFileSync(arquivo, 'utf8'));
    assert.equal(bom.bomFormat, 'CycloneDX');
    assert.equal(bom.specVersion, '1.5');
    assert.ok(bom.components.length > 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
