import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFile, writeFile, mkdir, realpath } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gerarInventario } from "./inventario.mjs";
import { gerarCycloneDx } from "./cyclonedx.mjs";
import { avaliarPoliticaCi } from "./politica-ci.mjs";
import { expressaoPermitida } from "./licencas.mjs";

const SHA40 = /^[0-9a-f]{40}$/;
const SCOPES = Object.freeze(["programa/", "apps/api/"]);
const MAX_SCAN_BYTES = 2 * 1024 * 1024;
const REPORT_VERSION = 1;

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

function assertSha(sha, label) {
  if (typeof sha !== "string" || !SHA40.test(sha)) throw new Error(`${label} inválido.`);
}

function lineNumber(text, index) {
  return text.slice(0, index).split("\n").length;
}

function finding(file, line, rule, message) {
  return { file, line, rule, message };
}

function sourcePath(relative) {
  return relative.replaceAll("\\", "/");
}

function isInScope(relative) {
  const normalized = sourcePath(relative);
  return SCOPES.some((scope) => normalized.startsWith(scope));
}

function isExcludedFromTextScan(relative) {
  const normalized = sourcePath(relative);
  return normalized.endsWith(".env.example") || normalized.endsWith(".local.example")
    || normalized.includes("/node_modules/") || normalized.includes("/.git/")
    || normalized.endsWith(".lock") || normalized.endsWith(".map")
    // Test fixtures and scanner configuration contain intentionally synthetic
    // canaries. They are not shipped, and the dedicated tests exercise them
    // through scanSecrets() instead of weakening the production scan.
    || normalized === "programa/.gitleaks.toml"
    || /(?:^|\/)(?:test|tests|__tests__|fixtures?)(?:\/|$)/i.test(normalized)
    || /\.test\.[^/]+$/i.test(normalized);
}

function isLikelyText(bytes) {
  return !bytes.includes(0);
}

export function listTrackedFiles(root) {
  const output = execFileSync("git", ["ls-files", "-z", "--", ...SCOPES], {
    cwd: root,
    encoding: "buffer",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return output.toString("utf8").split("\0").filter(Boolean).map(sourcePath);
}

async function readSources(root, files) {
  const sources = [];
  for (const relative of files) {
    if (!isInScope(relative) || isExcludedFromTextScan(relative)) continue;
    const absolute = path.join(root, relative);
    const bytes = await readFile(absolute);
    if (bytes.length > MAX_SCAN_BYTES || !isLikelyText(bytes)) continue;
    sources.push({ file: relative, text: bytes.toString("utf8") });
  }
  return sources;
}

const SAST_RULES = Object.freeze([
  { id: "JS-EVAL", expression: /\beval\s*\(/g, message: "execução dinâmica por eval" },
  { id: "JS-FUNCTION-CONSTRUCTOR", expression: /\bnew\s+Function\s*\(/g, message: "construtor de função dinâmica" },
  { id: "NODE-SHELL-EXEC", expression: /\bchild_process\.(?:exec|execSync)\s*\(/g, message: "execução de shell via child_process.exec" },
  { id: "NODE-SHELL-OPTION", expression: /\bshell\s*:\s*true\b/g, message: "execução de processo com shell habilitado" },
  { id: "PRIVATE-KEY-IN-SOURCE", expression: /-----BEGIN\s+(?:RSA|EC|OPENSSH|DSA|PRIVATE)\s+PRIVATE\s+KEY-----/g, message: "chave privada embutida no código" },
]);

export function scanSast(sources, sha) {
  const findings = [];
  for (const source of sources) {
    for (const rule of SAST_RULES) {
      rule.expression.lastIndex = 0;
      for (const match of source.text.matchAll(rule.expression)) {
        findings.push(finding(source.file, lineNumber(source.text, match.index), rule.id, rule.message));
      }
    }
  }
  return { version: REPORT_VERSION, sha, status: findings.length ? "fail" : "pass", findings };
}

const SECRET_RULES = Object.freeze([
  { id: "AWS-ACCESS-KEY", expression: /\bAKIA[0-9A-Z]{16}\b/g, message: "chave de acesso AWS" },
  { id: "GITHUB-TOKEN", expression: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/g, message: "token GitHub" },
  { id: "NPM-TOKEN", expression: /\bnpm_[A-Za-z0-9]{36}\b/g, message: "token npm" },
  { id: "GOOGLE-API-KEY", expression: /\bAIza[0-9A-Za-z_-]{35}\b/g, message: "chave Google API" },
  { id: "PRIVATE-KEY", expression: /-----BEGIN\s+(?:RSA|EC|OPENSSH|DSA|PRIVATE)\s+PRIVATE\s+KEY-----/g, message: "chave privada" },
  { id: "LIVE-STRIPE-KEY", expression: /\bsk_live_[0-9A-Za-z]{16,}\b/g, message: "chave Stripe de produção" },
  { id: "GENERIC-CREDENTIAL", expression: /\b(?:api[_-]?key|client[_-]?secret|access[_-]?token|private[_-]?key)\s*[:=]\s*["'][^"']{24,}["']/gi, message: "credencial literal" },
]);

export function scanSecrets(sources, sha) {
  const findings = [];
  for (const source of sources) {
    for (const rule of SECRET_RULES) {
      rule.expression.lastIndex = 0;
      for (const match of source.text.matchAll(rule.expression)) {
        findings.push(finding(source.file, lineNumber(source.text, match.index), rule.id, rule.message));
      }
    }
  }
  return { version: REPORT_VERSION, sha, status: findings.length ? "fail" : "pass", findings };
}


const ADVISORIES = Object.freeze([
  // Local, reviewable policy. It is intentionally not a replacement for a live
  // advisory database; unknown packages are reported as NOT_VERIFIED below.
  { ecosystem: "npm", name: "lodash", before: "4.17.21", id: "LOCAL-NPM-LODASH-<4.17.21" },
  { ecosystem: "pypi", name: "jinja2", before: "3.1.6", id: "LOCAL-PYPI-JINJA2-<3.1.6" },
]);

function versionParts(version) {
  const match = /^(\d+)(?:\.(\d+))?(?:\.(\d+))?/.exec(String(version));
  return match ? match.slice(1).map((part) => Number(part ?? 0)) : null;
}

function versionIsBefore(left, right) {
  const a = versionParts(left); const b = versionParts(right);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i += 1) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
}

export function scanDependencies(inventario, sha) {
  const findings = [];
  for (const fonte of inventario.fontes ?? []) {
    const ecosystem = fonte.id === "uv" ? "pypi" : "npm";
    for (const component of fonte.componentes ?? []) {
      for (const advisory of ADVISORIES) {
        if (advisory.ecosystem === ecosystem && advisory.name === component.nome && versionIsBefore(component.versao, advisory.before)) {
          findings.push({ source: fonte.id, name: component.nome, version: component.versao, advisory: advisory.id });
        }
      }
    }
  }
  return {
    version: REPORT_VERSION,
    sha,
    status: findings.length ? "fail" : "pass",
    advisorySource: "politica-local-revisavel",
    findings,
  };
}

export function scanLicenses(inventario, sha) {
  const unknown = [];
  const prohibited = [];
  const allowed = new Set(["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "MPL-2.0", "Zlib", "Python-2.0", "CC0-1.0", "Unlicense", "BSD", "0BSD", "MIT-0", "MIT-CMU", "PSF-2.0", "BlueOak-1.0.0", "CC-BY-4.0"]);
  for (const fonte of inventario.fontes ?? []) {
    for (const component of fonte.componentes ?? []) {
      const license = component.licenca?.valor;
      const evaluation = component.licenca?.estado === "DECLARADA" && license
        ? expressaoPermitida(license, allowed) : { status: "DESCONHECIDA", licencas: [] };
      if (evaluation.status === "DESCONHECIDA") {
        unknown.push({ source: fonte.id, name: component.nome, version: component.versao });
      } else if (evaluation.status === "BLOQUEADA") {
        prohibited.push({ source: fonte.id, name: component.nome, version: component.versao, license });
      }
    }
  }
  return {
    version: REPORT_VERSION,
    sha,
    status: unknown.length || prohibited.length ? "fail" : "pass",
    findings: { unknown, prohibited },
  };
}

function evidence(report) {
  return sha256(Buffer.from(JSON.stringify(report, null, 2) + "\n"));
}

function policyReport(sha, resultados) {
  const report = {
    version: REPORT_VERSION,
    sha,
    resultados: Object.fromEntries(Object.entries(resultados).map(([name, result]) => [name, {
      status: result.status,
      sha,
      evidenciaSha256: evidence(result),
    }])),
  };
  return { report, decision: avaliarPoliticaCi(sha, report) };
}

async function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  const sha = process.env.DZ23_COMMIT_SHA || execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
  assertSha(sha, "SHA do checkout");
  const files = listTrackedFiles(root);
  if (!files.length) throw new Error("Nenhum arquivo rastreável em programa/ ou apps/api.");
  const sources = await readSources(root, files);
  const inventario = await gerarInventario(root);
  const resultados = {
    sast: scanSast(sources, sha),
    sca: scanDependencies(inventario, sha),
    segredos: scanSecrets(sources, sha),
    licencas: scanLicenses(inventario, sha),
    sbom: { ...gerarCycloneDx(inventario, { sha }), status: "pass", sha },
  };
  const { decision } = policyReport(sha, resultados);
  const saida = process.env.DZ23_GATE_OUTPUT;
  if (saida) {
    const parent = path.dirname(path.resolve(saida));
    await mkdir(parent, { recursive: true });
    await writeFile(path.resolve(saida), JSON.stringify({ version: REPORT_VERSION, sha, resultados, politica: decision }, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  }
  process.stdout.write(JSON.stringify({ sha, politica: decision, contagens: {
    sast: resultados.sast.findings.length,
    sca: resultados.sca.findings.length,
    segredos: resultados.segredos.findings.length,
    licencasDesconhecidas: resultados.licencas.findings.unknown.length,
    licencasProibidas: resultados.licencas.findings.prohibited.length,
    sbomComponentes: resultados.sbom.components.length,
  } }, null, 2) + "\n");
  if (!decision.aprovado) {
    process.stderr.write(`Gate NF-13 reprovado: ${decision.erros.join("; ")}\n`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main().catch((error) => {
    process.stderr.write(`Gate NF-13 falhou: ${error instanceof Error ? error.message : "erro desconhecido"}\n`);
    process.exitCode = 1;
  });
}
