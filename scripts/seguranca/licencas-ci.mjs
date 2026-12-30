#!/usr/bin/env node

// Gate operacional da AP-10b. Declaração ausente ou não reconhecida não é
// convertida em aprovação por nome do pacote, URL ou ecossistema.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { classificarLicenca } from './licencas.mjs';

const npmLockfiles = [
  'programa/package-lock.json',
  'programa/backend/package-lock.json',
  'programa/frontend/package-lock.json',
  'programa/desktop/package-lock.json',
  'programa/word-addin/package-lock.json',
];
const uvLockfiles = ['apps/api/uv.lock'];

const itens = [];
for (const caminho of npmLockfiles) {
  const lock = JSON.parse(readFileSync(resolve(caminho), 'utf8'));
  for (const [packagePath, pacote] of Object.entries(lock.packages ?? {})) {
    if (!packagePath || !pacote.version || !packagePath.includes('node_modules/')) continue;
    const nome = pacote.name ?? packagePath.split('node_modules/').at(-1);
    const declaracao = typeof pacote.license === 'string'
      ? pacote.license
      : Array.isArray(pacote.licenses)
        ? pacote.licenses.map((item) => item.type).filter(Boolean).join(' AND ') || null
        : null;
    itens.push({ arquivo: caminho, nome, versao: pacote.version, licenca: declaracao });
  }
}

// uv.lock não oferece uma licença verificável para todos os pacotes. Cada
// bloco [[package]] sem campo license permanece explicitamente NOT_VERIFIED.
for (const caminho of uvLockfiles) {
  const texto = readFileSync(resolve(caminho), 'utf8');
  const blocos = texto.split(/^\[\[package\]\]$/m).slice(1);
  for (const bloco of blocos) {
    const nome = /^name = "([^"]+)"/m.exec(bloco)?.[1] ?? '<desconhecido>';
    const versao = /^version = "([^"]+)"/m.exec(bloco)?.[1] ?? '<desconhecida>';
    const licenca = /^license = "([^"]+)"/m.exec(bloco)?.[1] ?? null;
    itens.push({ arquivo: caminho, nome, versao, licenca });
  }
}

const resultados = itens.map((item) => ({ ...item, resultado: classificarLicenca(item.licenca) }));
const resumo = Object.fromEntries(['PASS', 'FAIL', 'NOT_VERIFIED'].map((estado) => [
  estado, resultados.filter((item) => item.resultado.estado === estado).length,
]));
console.log(JSON.stringify({ arquivos: [...npmLockfiles, ...uvLockfiles], total: resultados.length, resumo }, null, 2));
for (const item of resultados.filter((item) => item.resultado.estado !== 'PASS')) {
  console.error(`${item.resultado.estado}: ${item.arquivo}: ${item.nome}@${item.versao} (${item.resultado.motivo})`);
}
if (resumo.FAIL || resumo.NOT_VERIFIED) {
  process.exitCode = 1;
}
