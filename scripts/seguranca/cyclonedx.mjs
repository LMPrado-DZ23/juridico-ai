import { validarLicenca } from './licencas.mjs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gerarInventario, gravarTemporario } from './inventario.mjs';

const comparar = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const ecossistemas = { 'npm-raiz': 'npm', 'npm-web': 'npm', 'npm-backend': 'npm', 'npm-frontend': 'npm', 'npm-desktop': 'npm', 'npm-word-addin': 'npm', 'bun-backend': 'npm', 'bun-frontend': 'npm', uv: 'pypi', cargo: 'cargo' };

// Os digests identificam lockfiles inteiros. Não são hashes dos pacotes.
export function gerarCycloneDx(inventario, { sha } = {}) {
  if (sha !== undefined && (typeof sha !== 'string' || !/^[0-9a-f]{40}$/.test(sha))) {
    throw new Error('SHA de origem inválido.');
  }
  if (inventario?.formato !== 'dz23-inventario-lockfiles' || inventario.versao !== 1
      || !Array.isArray(inventario.fontes)) throw new Error('Inventário inválido.');
  const grupos = new Map();
  for (const fonte of inventario.fontes) {
    const ecossistema = Object.hasOwn(ecossistemas, fonte.id) && ecossistemas[fonte.id];
    if (!ecossistema || !/^[a-f0-9]{64}$/.test(fonte.sha256) || !Array.isArray(fonte.componentes)) {
      throw new Error('Fonte inválida.');
    }
    for (const item of fonte.componentes) {
      if (typeof item.nome !== 'string' || item.nome.length > 214
          || !/^(?:@[a-zA-Z0-9._-]+\/)?[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(item.nome)
          || typeof item.versao !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9.+_-]{0,127}$/.test(item.versao)
          || (item.commitGit != null && (typeof item.commitGit !== 'string' || !/^[a-f0-9]{40}$/.test(item.commitGit) || !item.origemSha256))
          || (item.origemSha256 != null && (typeof item.origemSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(item.origemSha256)))) {
        throw new Error('Componente inválido.');
      }
      // Sem origem comprovada, não une ocorrências de lockfiles distintos.
      const origem = item.origemSha256 || 'desconhecida:' + fonte.id;
      const chave = JSON.stringify([ecossistema, item.nome, item.versao, origem, item.commitGit ?? null]);
      if (!grupos.has(chave)) grupos.set(chave, {
        ecossistema, nome: item.nome, versao: item.versao, origem, commitGit: item.commitGit ?? null,
        licencas: new Set(), declaracoes: new Set(), fontes: new Set(), desconhecida: false,
      });
      const grupo = grupos.get(chave);
      grupo.fontes.add(JSON.stringify({ id: fonte.id, sha256: fonte.sha256 }));
      const valor = item.licenca?.valor;
      if (item.licenca?.estado === 'DECLARADA' && validarLicenca(valor)) {
        grupo.licencas.add(validarLicenca(valor));
        grupo.declaracoes.add(JSON.stringify({ fonte: fonte.id, valor: validarLicenca(valor) }));
      } else grupo.desconhecida = true;
    }
  }
  const components = [...grupos.values()].sort((a, b) => comparar(a.ecossistema, b.ecossistema)
    || comparar(a.nome, b.nome) || comparar(a.versao, b.versao) || comparar(a.origem, b.origem) || comparar(a.commitGit ?? '', b.commitGit ?? '')).map(grupo => {
    const properties = [
      { name: 'dz23:ecossistema', value: grupo.ecossistema },
      { name: 'dz23:origem:identidade', value: grupo.origem },
      ...[...grupo.fontes].sort().map(value => ({ name: 'dz23:lockfile:fonte', value })),
      ...(grupo.commitGit ? [{ name: 'dz23:git:commit', value: grupo.commitGit }] : []),
      ...[...grupo.declaracoes].sort().map(value => ({ name: 'dz23:licenca:declaracao', value })),
    ];
    if (grupo.desconhecida) properties.push({ name: 'dz23:licenca:estado', value: 'DESCONHECIDA' });
    if (grupo.licencas.size > 1) properties.push({ name: 'dz23:licenca:estado', value: 'CONFLITANTE' });
    const component = {
      type: 'library',
      'bom-ref': [grupo.ecossistema, grupo.nome, grupo.versao, grupo.origem, ...(grupo.commitGit ? [grupo.commitGit] : [])].map(encodeURIComponent).join(':'),
      name: grupo.nome,
      version: grupo.versao,
    };
    if (grupo.licencas.size === 1 && !grupo.desconhecida)
      component.licenses = [...grupo.licencas].map(name => ({ license: { name } }));
    component.properties = properties;
    return component;
  });
  return { bomFormat: 'CycloneDX', specVersion: '1.5', version: 1,
    ...(sha ? { metadata: { properties: [{ name: 'dz23:commit:sha', value: sha }] } } : {}), components };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--ajuda') {
    process.stdout.write('Uso: node scripts/seguranca/cyclonedx.mjs [--saida CAMINHO]\nSem --saida, JSON em stdout. Arquivo novo apenas em temporário ou RUNNER_TEMP.\n');
    return;
  }
  if (args.length && (args.length !== 2 || args[0] !== '--saida' || !args[1])) {
    throw new Error('Argumentos inválidos.');
  }
  const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const json = JSON.stringify(gerarCycloneDx(await gerarInventario(raiz), { sha: process.env.DZ23_COMMIT_SHA }), null, 2) + '\n';
  if (args.length) await gravarTemporario(args[1], json);
  else process.stdout.write(json);
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main().catch(() => {
    process.stderr.write('Falha ao exportar CycloneDX. Verifique argumentos, inventário e destino temporário.\n');
    process.exitCode = 1;
  });
}
