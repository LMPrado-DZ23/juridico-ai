import { validarLicenca } from './licencas.mjs';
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
  'programa/backend/bun.lock',
  'programa/frontend/bun.lock',
]);
export const LOCKFILE_IDS = Object.freeze([
  'npm-raiz', 'npm-backend', 'npm-frontend', 'npm-desktop', 'npm-word-addin', 'uv', 'bun-backend', 'bun-frontend',
]);
const MAX_BYTES = 32 * 1024 * 1024;
const NAME = /^(?:@[a-zA-Z0-9._-]+\/)?[a-zA-Z0-9][a-zA-Z0-9._-]*$/;
const VERSION = /^[a-zA-Z0-9][a-zA-Z0-9.+_-]{0,127}$/;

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

function componente(nome, versao, declaracao, origem) {
  if (typeof nome !== 'string' || nome.length > 214 || !NAME.test(nome)
      || typeof versao !== 'string' || !VERSION.test(versao)) {
    throw new Error('Nome ou versão inválidos no lockfile.');
  }
  const declarada = validarLicenca(declaracao);
  return { nome, versao, origemSha256: origemSha256(origem), commitGit: commitGit(origem), licenca: { estado: declarada ? 'DECLARADA' : 'DESCONHECIDA', valor: declarada } };
}

export function lerNpm(conteudo) {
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
    const partes = local.split('/');
    const indice = partes.lastIndexOf('node_modules');
    const nome = partes.slice(indice + 1).join('/');
    itens.push(componente(pacote.name ?? nome, pacote.version, pacote.license, pacote.resolved));
  }
  return itens;
}

// Bun escreve JSON com vírgulas finais. Remove somente vírgulas fora de strings.
export function lerBun(conteudo) {
  let texto = "", string = false, escape = false;
  for (let i = 0; i < conteudo.length; i++) {
    const c = conteudo[i];
    if (string) {
      texto += c;
      if (escape) escape = false;
      else if (c === "\\") escape = true;
      else if (c === '"') string = false;
    } else if (c === '"') { string = true; texto += c; }
    else if (c === "," && /^\s*[}\]]/.test(conteudo.slice(i + 1))) continue;
    else texto += c;
  }
  const lock = JSON.parse(texto);
  if (lock.lockfileVersion !== 1 || !lock.packages || Array.isArray(lock.packages))
    throw Error("Lock Bun inválido.");
  return Object.values(lock.packages).map(pacote => {
    if (!Array.isArray(pacote) || typeof pacote[0] !== "string") throw Error("Pacote Bun inválido.");
    const separador = pacote[0].lastIndexOf("@");
    if (separador <= 0) throw Error("Identificador Bun inválido.");
    // O lock Bun não declara licença. A ausência permanece bloqueante.
    const nome = pacote[0].slice(0, separador), versao = pacote[0].slice(separador + 1);
    if (/^https?:\/\//i.test(versao)) {
      // A URL identifica a origem, sem afirmar uma versão semântica.
      const identidade = origemSha256(versao);
      if (!identidade) throw Error("Origem Bun inválida.");
      return componente(nome, "origem-" + identidade, null, versao);
    }
    return componente(nome, versao, null, null);
  });
}

// Subconjunto conservador de TOML usado nos blocos [[package]] de uv e Cargo.
// Lê apenas campos escalares no início do bloco. Não interpreta URLs ou dependências.
export function lerToml(conteudo, ecossistema) {
  if (!['pypi', 'cargo'].includes(ecossistema)) throw new Error('Ecossistema inválido.');
  const itens = [];
  let bloco = null;
  const fechar = () => {
    if (!bloco) return;
    itens.push(componente(bloco.name, bloco.version, bloco.license, bloco.origem));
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
      : relativo.endsWith('bun.lock') ? lerBun(conteudo)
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
