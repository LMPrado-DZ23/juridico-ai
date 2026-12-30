#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const saida = process.argv[process.argv.indexOf('--saida') + 1];
if (!saida) throw new Error('Uso: node scripts/seguranca/sbom.mjs --saida <arquivo>');
const lockfiles = [
  'programa/package-lock.json', 'programa/backend/package-lock.json',
  'programa/frontend/package-lock.json', 'programa/desktop/package-lock.json',
  'programa/word-addin/package-lock.json', 'apps/api/uv.lock',
];
const components = [];
for (const caminho of lockfiles) {
  const texto = readFileSync(resolve(caminho), 'utf8');
  if (caminho.endsWith('package-lock.json')) {
    const lock = JSON.parse(texto);
    for (const [packagePath, pacote] of Object.entries(lock.packages ?? {})) {
      if (!packagePath.includes('node_modules/') || !pacote.version) continue;
      const nome = pacote.name ?? packagePath.split('node_modules/').at(-1);
      components.push({ type: 'library', name: nome, version: pacote.version,
        purl: `pkg:npm/${nome}@${pacote.version}`, properties: [{ name: 'dz23:lockfile', value: caminho }] });
    }
  } else {
    for (const bloco of texto.split(/^\[\[package\]\]$/m).slice(1)) {
      const nome = /^name = "([^"]+)"/m.exec(bloco)?.[1];
      const versao = /^version = "([^"]+)"/m.exec(bloco)?.[1];
      if (nome && versao) components.push({ type: 'library', name: nome, version: versao,
        purl: `pkg:pypi/${nome}@${versao}`, properties: [{ name: 'dz23:lockfile', value: caminho }] });
    }
  }
}
const bom = { bomFormat: 'CycloneDX', specVersion: '1.5', version: 1,
  metadata: { timestamp: new Date().toISOString(), tools: [{ vendor: 'DZ23', name: 'sbom.mjs', version: '1' }] },
  components };
const json = JSON.stringify(bom, null, 2);
writeFileSync(saida, json);
console.log(JSON.stringify({ arquivo: saida, componentes: components.length,
  sha256: createHash('sha256').update(json).digest('hex') }));
