import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('o gate de licenças não transforma lacunas em aprovação', () => {
  const resultado = spawnSync(process.execPath, ['scripts/seguranca/licencas-ci.mjs'], {
    encoding: 'utf8',
  });
  assert.equal(resultado.status, 1);
  assert.match(resultado.stdout, /NOT_VERIFIED/);
  assert.match(resultado.stderr, /NOT_VERIFIED:/);
});
