import test from 'node:test';
import assert from 'node:assert/strict';
import { auditarComponentes, classificarLicenca, resumoLicencas, validarLicenca } from './licencas.mjs';

test('licença declarada e permitida passa sem inferência', () => {
  assert.deepEqual(classificarLicenca('MIT'), {
    estado: 'PASS', motivo: 'LICENCA_DECLARADA_E_PERMITIDA', valor: 'MIT',
  });
  assert.equal(validarLicenca('MIT OR Apache-2.0'), 'MIT OR Apache-2.0');
});

test('licença ausente permanece NOT_VERIFIED', () => {
  for (const valor of [undefined, null, '', '   ']) {
    assert.equal(classificarLicenca(valor).estado, 'NOT_VERIFIED');
    assert.equal(validarLicenca(valor), null);
  }
});

test('identificador desconhecido não é convertido em licença válida', () => {
  const resultado = classificarLicenca('Licenca-Que-Nao-Existe');
  assert.deepEqual(resultado, {
    estado: 'NOT_VERIFIED', motivo: 'IDENTIFICADOR_NAO_RECONHECIDO', valor: null,
  });
});

test('licença explicitamente proibida falha', () => {
  for (const valor of ['UNLICENSED', 'Proprietary', 'BUSL-1.1']) {
    assert.equal(classificarLicenca(valor).estado, 'FAIL', valor);
    assert.equal(classificarLicenca(valor).motivo, 'LICENCA_PROIBIDA');
  }
});

test('expressão com operador misto ou texto arbitrário permanece não verificada', () => {
  for (const valor of ['MIT AND ISC OR Apache-2.0', 'MIT WITH excecao', 'texto arbitrário']) {
    assert.equal(classificarLicenca(valor).estado, 'NOT_VERIFIED', valor);
  }
});

test('auditoria não usa nome do componente para inventar licença', () => {
  const itens = auditarComponentes([
    { nome: 'pacote-conhecido', versao: '1.0.0' },
    { nome: 'pacote-permitido', versao: '1.0.0', licenca: 'MIT' },
    { nome: 'pacote-proibido', versao: '1.0.0', licenca: 'UNLICENSED' },
  ]);
  assert.equal(itens[0].licenca.estado, 'NOT_VERIFIED');
  assert.equal(itens[1].licenca.estado, 'PASS');
  assert.equal(itens[2].licenca.estado, 'FAIL');
  assert.deepEqual(resumoLicencas([
    { nome: 'a', versao: '1', licenca: 'MIT' },
    { nome: 'b', versao: '1', licenca: 'UNLICENSED' },
    { nome: 'c', versao: '1' },
  ]), { PASS: 1, FAIL: 1, NOT_VERIFIED: 1 });
});
