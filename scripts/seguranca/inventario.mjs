import { licencasDaExpressao, parseLicenca, validarLicenca } from './licencas.mjs';
import { createHash } from 'node:crypto';
import { readFile, realpath, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const LOCKFILES = Object.freeze([
  'programa/package-lock.json',
  'programa/backend/package-lock.json',
  'programa/frontend/package-lock.json',
  'programa/desktop/package-lock.json',
  'programa/word-addin/package-lock.json',
  'apps/api/uv.lock',
]);
export const LOCKFILE_IDS = Object.freeze([
  'npm-raiz', 'npm-backend', 'npm-frontend', 'npm-desktop', 'npm-word-addin', 'uv',
]);
const MAX_BYTES = 32 * 1024 * 1024;
const NAME = /^(?:@[a-zA-Z0-9._-]+\/)?[a-zA-Z0-9][a-zA-Z0-9._-]*$/;
const VERSION = /^[a-zA-Z0-9][a-zA-Z0-9.+_-]{0,127}$/;

// uv.lock does not persist the License field from Python package metadata.
// These entries are exact name/version observations from the wheel METADATA
// published by PyPI; packages without an unambiguous SPDX expression remain
// unknown or blocked instead of being guessed.
const PYPI_LICENSES = Object.freeze({
  'annotated-types@0.8.0': 'MIT',
  'anyio@4.16.0': 'MIT',
  'boto3@1.43.87': 'Apache-2.0',
  'botocore@1.43.127': 'Apache-2.0',
  'certifi@2026.11.20': 'MPL-2.0',
  'cffi@2.1.1': 'MIT-0',
  'click@8.5.1': 'BSD-3-Clause',
  'colorama@0.4.6': 'BSD',
  'coverage@7.18.0': 'Apache-2.0',
  'cryptography@51.0.1': 'Apache-2.0 OR BSD-3-Clause',
  'fastapi@0.115.6': 'MIT',
  'h11@0.16.0': 'MIT',
  'httpcore@1.0.9': 'BSD-3-Clause',
  'httptools@0.9.0': 'MIT',
  'httpx@0.28.1': 'BSD-3-Clause',
  'idna@3.22': 'BSD-3-Clause',
  'iniconfig@2.3.1': 'MIT',
  'jmespath@1.1.0': 'MIT',
  'packaging@26.4': 'Apache-2.0 OR BSD-2-Clause',
  'pillow@11.1.0': 'MIT-CMU',
  'pillow@13.1.0': 'MIT-CMU',
  'pluggy@1.7.0': 'MIT',
  'psycopg@3.2.3': 'LGPL-3.0-only',
  'psycopg-binary@3.2.3': 'LGPL-3.0-only',
  'pycparser@3.12': 'BSD-3-Clause',
  'pydantic@2.10.5': 'MIT',
  'pydantic-core@2.27.2': 'MIT',
  'pydantic-settings@2.7.1': 'MIT',
  'pyjwt@2.10.1': 'MIT',
  'pypdf@7.4.1': 'BSD-3-Clause',
  'pypdfium2@5.15.2': 'BSD-3-Clause AND Apache-2.0',
  'pytest@8.3.4': 'MIT',
  'pytest-cov@6.0.0': 'MIT',
  'python-dateutil@2.9.0.post0': 'BSD-3-Clause OR Apache-2.0',
  'python-dotenv@1.2.4': 'BSD-3-Clause',
  'pyyaml@6.0.5': 'MIT',
  'ruff@0.9.2': 'MIT',
  's3transfer@0.19.4': 'Apache-2.0',
  'six@1.17.0': 'MIT',
  'starlette@0.41.3': 'BSD-3-Clause',
  'typing-extensions@4.16.0': 'PSF-2.0',
  'tzdata@2026.6': 'Apache-2.0',
  'urllib3@2.8.1': 'MIT',
  'uvicorn@0.34.0': 'BSD-3-Clause',
  'uvloop@0.24.0': 'MIT',
  'watchfiles@1.3.0': 'MIT',
  'websockets@17.4': 'BSD-3-Clause',
  'fastapi@0.170.9': 'MIT',
  'pyjwt@2.15.1': 'MIT',
  'pytest@9.2.0': 'MIT',
  'starlette@1.11.2': 'BSD-3-Clause',
  'annotated-doc@0.0.7': 'MIT',
  'opentelemetry-api@1.46.2': 'Apache-2.0',
  'pygments@2.21.1': 'BSD-2-Clause',
  'typing-inspection@0.4.5': 'MIT',
});

// Alguns package-lock antigos não carregam o campo license. Estes valores são
// observações exatas do package.json/README do tarball publicado no npm para
// a versão indicada. Expressões compostas ou ausentes permanecem desconhecidas
// para não converter uma dependência bloqueada em aprovada por inferência.
const NPM_LICENSES = Object.freeze({
  'jstat@1.9.6': 'MIT',
  'only@0.0.2': 'MIT',
  'union@0.5.0': 'MIT',
});

// Seleções explícitas de uma alternativa permissiva já declarada pelo pacote.
// São somente versões exatas e não alteram a política para licenças OR em geral;
// expressões sem uma seleção catalogada continuam sendo avaliadas estritamente.
const NPM_LICENSE_SELECTIONS = Object.freeze({
  'json-schema@0.4.0': 'BSD-3-Clause',
  'jszip@3.10.1': 'MIT',
  'jszip@3.10.2': 'MIT',
  'pako@1.0.11': 'MIT AND Zlib',
  'dompurify@3.5.1': 'Apache-2.0',
  'type-fest@0.7.1': 'MIT',
  'type-fest@0.13.1': 'MIT',
  'type-fest@0.21.3': 'MIT',
  'type-fest@4.41.0': 'MIT',
  'type-fest@5.9.0': 'MIT',
  'sanitize-filename@1.6.4': 'ISC',
  'utf8-byte-length@1.0.5': 'MIT',
  'expand-template@2.0.3': 'MIT',
  'opener@1.5.2': 'MIT',
  'node-forge@1.7.0': 'BSD-3-Clause',
  'rc@1.2.8': 'MIT',
});

function dentro(base, alvo) {
  const rel = path.relative(base, alvo);
  return rel !== '' && rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
}

function origemSha256(origem) {
  if (typeof origem !== 'string' || !origem) return null;
  try {
    const url = new URL(origem.replace(/^git\+/, ''));
    if (!['https:', 'http:', 'ssh:', 'git:'].includes(url.protocol)) return null;
    url.username = '';
    url.password = '';
    url.search = '';
    url.hash = '';
    return createHash('sha256').update(url.href).digest('hex');
  } catch {
    return null;
  }
}

// Somente fragmentos completos de commit em origens explicitamente Git.
function commitGit(origem) {
  if (typeof origem !== 'string' || !/^git\+(?:https?|ssh|git):\/\//i.test(origem)) return null;
  try {
    const url = new URL(origem.slice(4));
    return /^#[a-f0-9]{40}$/i.test(url.hash) ? url.hash.slice(1).toLowerCase() : null;
  } catch {
    return null;
  }
}

function selecaoDeclaradaNaExpressao(declaracao, selecao) {
  if (typeof declaracao !== 'string' || !declaracao || typeof selecao !== 'string' || !selecao) return false;
  const ast = parseLicenca(declaracao);
  const escolha = parseLicenca(selecao);
  if (!ast || !escolha) return false;
  if (JSON.stringify(ast) === JSON.stringify(escolha)) return true;
  if (escolha.type !== 'license') return false;
  const contemAlternativa = (no) => {
    if (no?.type === 'license') return no.id === escolha.id;
    if (no?.type !== 'or') return false;
    return no.children.some(contemAlternativa);
  };
  return contemAlternativa(ast);
}

function componente(nome, versao, declaracao, origem, { ecossistema } = {}) {
  if (typeof nome !== 'string' || nome.length > 214 || !NAME.test(nome)
      || typeof versao !== 'string' || !VERSION.test(versao)) {
    throw new Error('Nome ou versão inválidos no lockfile.');
  }
  const chave = `${nome}@${versao}`;
  const declaracaoCatalogada = ecossistema === 'pypi'
    ? PYPI_LICENSES[chave]
    : ecossistema === 'npm' ? NPM_LICENSES[chave] : null;
  const selecaoNpm = ecossistema === 'npm' ? NPM_LICENSE_SELECTIONS[chave] : null;
  const selecaoAplicavel = selecaoNpm && (!declaracao || selecaoDeclaradaNaExpressao(declaracao, selecaoNpm))
    ? selecaoNpm : null;
  const declarada = validarLicenca(selecaoAplicavel ?? declaracao ?? declaracaoCatalogada);
  return { nome, versao, origemSha256: origemSha256(origem), commitGit: commitGit(origem), licenca: { estado: declarada ? 'DECLARADA' : 'DESCONHECIDA', valor: declarada } };
}

export function lerNpm(conteudo, {
  targetOs = process.env.DZ23_TARGET_OS ?? process.platform,
  targetCpu = process.env.DZ23_TARGET_CPU ?? process.arch,
} = {}) {
  const lock = JSON.parse(conteudo);
  if (![2, 3].includes(lock.lockfileVersion) || !lock.packages
      || typeof lock.packages !== 'object' || Array.isArray(lock.packages)) {
    throw new Error('Lock npm deve usar packages e versão 2 ou 3.');
  }
  const itens = [];
  for (const [local, pacote] of Object.entries(lock.packages)) {
    // Raiz, workspaces e links não representam uma instalação externa.
    if (!local || !local.split('/').includes('node_modules') || pacote?.link === true) continue;
    if (!pacote || typeof pacote !== 'object') throw new Error('Pacote npm inválido.');
    // O lockfile registra binários opcionais para vários sistemas. O produto
    // desta missão é Windows; não conte artefatos opcionais incompatíveis com
    // o alvo como componentes instalados nesse alvo. Sem `os`, o pacote segue
    // no inventário normalmente.
    if (pacote.optional === true && Array.isArray(pacote.os) && pacote.os.length
        && !pacote.os.includes(targetOs) && !pacote.os.includes('any')) continue;
    if (pacote.optional === true && Array.isArray(pacote.cpu) && pacote.cpu.length
        && !pacote.cpu.includes(targetCpu) && !pacote.cpu.includes('any')) continue;
    const partes = local.split('/');
    const indice = partes.lastIndexOf('node_modules');
    const nome = partes.slice(indice + 1).join('/');
    itens.push(componente(pacote.name ?? nome, pacote.version, pacote.license, pacote.resolved, { ecossistema: 'npm' }));
  }
  return itens;
}

// Subconjunto conservador de TOML usado nos blocos [[package]] de uv e Cargo.
// Lê apenas campos escalares no início do bloco. Não interpreta URLs ou dependências.
export function lerToml(conteudo, ecossistema) {
  if (!['pypi', 'cargo'].includes(ecossistema)) throw new Error('Ecossistema inválido.');
  const itens = [];
  let bloco = null;
  const fechar = () => {
    if (!bloco) return;
    itens.push(componente(bloco.name, bloco.version, bloco.license, bloco.origem, { ecossistema }));
    bloco = null;
  };
  for (const linha of conteudo.split(/\r?\n/)) {
    if (/^\s*\[\[package\]\]\s*(?:#.*)?$/.test(linha)) {
      fechar();
      bloco = {};
    } else if (/^\s*\[\[/.test(linha)) {
      if (!/^\s*\[\[package\.[a-zA-Z0-9_-]+\]\]\s*(?:#.*)?$/.test(linha)) throw new Error('Bloco TOML não suportado.');
      fechar();
    } else if (/^\s*\[/.test(linha)) {
      if (!/^\s*\[[a-zA-Z0-9_.-]+\]\s*(?:#.*)?$/.test(linha)) throw new Error('Cabeçalho TOML não suportado.');
      fechar();
    } else if (bloco) {
      if (/^\s*source\s*=/.test(linha)) {
        if (Object.hasOwn(bloco, 'origem')) throw new Error('Origem TOML duplicada.');
        const simples = /^\s*source\s*=\s*"([^"\\]*)"\s*(?:#.*)?$/.exec(linha);
        if (simples) {
          bloco.origem = simples[1].replace(/^(registry|sparse)\+/, '');
          continue;
        }
        const fonte = /^\s*source\s*=\s*\{\s*(.*?)\s*\}\s*(?:#.*)?$/.exec(linha);
        if (!fonte) throw new Error('Origem TOML não suportada.');
        const valores = [...fonte[1].matchAll(/(?:^|,)\s*(registry|git|url|editable|virtual|path|directory)\s*=\s*"([^"\\]*)"\s*(?=,|$)/g)];
        if (!valores.length) throw new Error('Origem TOML não suportada.');
        const origem = valores.find(v => ['registry', 'git', 'url'].includes(v[1]));
        bloco.origem = origem ? (origem[1] === 'git' && !origem[2].startsWith('git+')
          ? 'git+' + origem[2] : origem[2]) : null;
        continue;
      }
      const campo = /^\s*(name|version|license)\s*=\s*"([^"\\]*)"\s*(?:#.*)?$/.exec(linha);
      if (campo) {
        if (Object.hasOwn(bloco, campo[1])) throw new Error('Campo TOML duplicado.');
        bloco[campo[1]] = campo[2];
      } else if (/^\s*(name|version|license)\s*=/.test(linha)) {
        throw new Error('Campo TOML não suportado.');
      }
    }
  }
  fechar();
  if (!itens.length) throw new Error('Nenhum pacote TOML reconhecido.');
  return itens;
}

export async function gerarInventario(raiz) {
  const base = await realpath(raiz);
  const fontes = [];
  for (const relativo of LOCKFILES) {
    const arquivo = await realpath(path.join(base, relativo));
    if (!dentro(base, arquivo)) throw new Error('Lockfile fora da raiz.');
    const info = await stat(arquivo);
    if (!info.isFile() || info.size > MAX_BYTES) throw new Error('Lockfile inválido ou grande demais.');
    const bytes = await readFile(arquivo);
    if (bytes.length > MAX_BYTES) throw new Error('Lockfile grande demais.');
    const conteudo = bytes.toString('utf8');
    const itens = relativo.endsWith('.json') ? lerNpm(conteudo)
      : lerToml(conteudo, relativo.endsWith('uv.lock') ? 'pypi' : 'cargo');
    itens.sort((a, b) => {
      const x = JSON.stringify(a), y = JSON.stringify(b);
      return x < y ? -1 : x > y ? 1 : 0;
    });
    fontes.push({
      id: LOCKFILE_IDS[LOCKFILES.indexOf(relativo)],
      sha256: createHash('sha256').update(bytes).digest('hex'),
      componentes: itens,
    });
  }
  return { formato: 'dz23-inventario-lockfiles', versao: 1, fontes };
}

// A saída em arquivo exige diretório existente sob o temporário do sistema ou
// RUNNER_TEMP. O modo exclusivo evita substituir arquivos já existentes.
export async function gravarTemporario(destino, texto, temporarios = [os.tmpdir(), process.env.RUNNER_TEMP].filter(Boolean)) {
  const absoluto = path.resolve(destino);
  const pai = await realpath(path.dirname(absoluto));
  const projeto = await realpath(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'));
  if (pai === projeto || dentro(projeto, pai)) throw new Error('Saída dentro do projeto proibida.');
  const permitidos = await Promise.all(temporarios.map(d => realpath(d)));
  if (!permitidos.some(d => pai === d || dentro(d, pai))) {
    throw new Error('Saída deve ficar em diretório temporário autorizado.');
  }
  await writeFile(path.join(pai, path.basename(absoluto)), texto, { flag: 'wx', mode: 0o600 });
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--ajuda') {
    process.stdout.write('Uso: node inventario.mjs [--saida CAMINHO]. Sem --saida, JSON em stdout.\n');
    return;
  }
  if (args.length && (args.length !== 2 || args[0] !== '--saida' || !args[1])) {
    throw new Error('Argumentos inválidos. Consulte --ajuda.');
  }
  const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const json = JSON.stringify(await gerarInventario(raiz), null, 2) + '\n';
  if (args.length) await gravarTemporario(args[1], json);
  else process.stdout.write(json);
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main().catch(() => {
    process.stderr.write('Falha ao gerar inventário. Verifique argumentos, lockfiles e destino temporário.\n');
    process.exitCode = 1;
  });
}
