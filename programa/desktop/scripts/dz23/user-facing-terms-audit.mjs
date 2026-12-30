import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const desktopRoot = path.resolve(import.meta.dirname, "../..");
const repoRoot = path.resolve(desktopRoot, "../..");
const auditRepoRoot = process.env.DZ23_TERMS_AUDIT_REPO_ROOT
  ? path.resolve(process.env.DZ23_TERMS_AUDIT_REPO_ROOT)
  : repoRoot;
const auditDesktopRoot = path.join(auditRepoRoot, "programa", "desktop");
const termsPath = path.join(
  process.env.DZ23_TERMS_AUDIT_TERMS_PATH
    ? path.resolve(process.env.DZ23_TERMS_AUDIT_TERMS_PATH)
    : path.join(desktopRoot, "scripts", "dz23", "termos-proibidos-visiveis.json"),
);
const forbidden = JSON.parse(fs.readFileSync(termsPath, "utf8"));
const roots = [
  path.join(auditDesktopRoot, "src"),
  path.join(auditRepoRoot, "programa", "frontend", "src"),
  path.join(auditRepoRoot, "programa", "word-addin", "src"),
  path.join(auditRepoRoot, "docs", "plano", "telas", "Estados.html"),
];
const extensions = new Set([
  ".html", ".js", ".cjs", ".mjs", ".jsx", ".ts", ".tsx", ".mts", ".cts", ".css", ".json",
]);
const visibleProperty = "(?:textContent|innerText|label|title|description|placeholder|aria-label|alt|helperText|emptyState|error|message|children)";
const visibleAssignments = new RegExp(
  `(?:${visibleProperty}|[\\\"']${visibleProperty}[\\\"'])\\s*[:=]\\s*([\\\"'\\\`])((?:\\\\.|(?!\\1)[\\s\\S])*?)\\1`,
  "g",
);
const findings = [];

function filesUnder(target) {
  if (!fs.existsSync(target)) throw new Error(`raiz obrigatória ausente: ${path.relative(repoRoot, target)}`);
  const stat = fs.statSync(target);
  if (stat.isFile()) return [target];
  const result = [];
  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (["node_modules", "dist", ".next", ".git"].includes(entry.name)) continue;
    const child = path.join(target, entry.name);
    if (entry.isDirectory()) result.push(...filesUnder(child));
    else if (extensions.has(path.extname(entry.name).toLowerCase())) result.push(child);
  }
  return result;
}

function htmlVisible(source) {
  const accessibleAttributes = [];
  const attributePattern = /\b(?:alt|title|aria-label|placeholder)\s*=\s*(["'])([\s\S]*?)\1/gi;
  for (const match of source.matchAll(attributePattern)) accessibleAttributes.push(match[2]);
  const body = source
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ");
  return `${accessibleAttributes.join("\n")}\n${body}`;
}

function stripCommentsPreservingStrings(source) {
  let result = "";
  let quote = null;
  let escaped = false;
  let blockComment = false;
  let lineComment = false;
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];
    if (lineComment) {
      if (char === "\n" || char === "\r") {
        lineComment = false;
        result += char;
      } else result += " ";
      continue;
    }
    if (blockComment) {
      if (char === "*" && next === "/") {
        result += "  ";
        index += 1;
        blockComment = false;
      } else result += char === "\n" || char === "\r" ? char : " ";
      continue;
    }
    if (quote) {
      result += char;
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "\"" || char === "'" || char === "`") {
      quote = char;
      result += char;
    } else if (char === "/" && next === "/") {
      result += "  ";
      index += 1;
      lineComment = true;
    } else if (char === "/" && next === "*") {
      result += "  ";
      index += 1;
      blockComment = true;
    } else result += char;
  }
  return result;
}

function candidateText(source, extension) {
  if (extension === ".html") return htmlVisible(source);
  if (extension === ".css") {
    return [...source.matchAll(/\bcontent\s*:\s*(?:["'])([\s\S]*?)(?:["'])/gi)]
      .map((match) => match[1])
      .join("\n");
  }
  if (extension === ".json") {
    return [...source.matchAll(/"([^"\\]*(?:\\.[^"\\]*)*)"/g)]
      .map((match) => match[1])
      .join("\n");
  }
  const withoutComments = stripCommentsPreservingStrings(source);
  const candidates = [];
  for (const match of withoutComments.matchAll(visibleAssignments)) candidates.push(match[2]);
  for (const match of withoutComments.matchAll(/>\s*([^<>{]*?\S[^<>{]*?)\s*<\/[A-Za-z][^>]*>/gs)) candidates.push(match[1]);
  return candidates.join("\n");
}

let files;
let collectionFailed = false;
try {
  files = roots.flatMap(filesUnder);
} catch (error) {
  console.error("AUDITORIA_TERMOS_VISIVEIS: FAIL");
  console.error(`- ${error.message}`);
  process.exitCode = 1;
  collectionFailed = true;
  files = [];
}

for (const file of files) {
  if (/\.(?:test|spec)\.[^.]+$/i.test(file)) continue;
  const extension = path.extname(file).toLowerCase();
  const source = fs.readFileSync(file, "utf8");
  const candidates = candidateText(source, extension);
  for (const term of forbidden) {
    const pattern = new RegExp(
      `(?<!\\w)${term.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}(?!\\w)`,
      "i",
    );
    if (pattern.test(candidates)) {
      const relative = path.relative(repoRoot, file).replaceAll(path.sep, "/");
      findings.push(`${relative}: termo proibido visível ${JSON.stringify(term)}`);
    }
  }
}

if (collectionFailed || findings.length) {
  console.error("AUDITORIA_TERMOS_VISIVEIS: FAIL");
  for (const finding of findings) console.error(`- ${finding}`);
  process.exitCode = 1;
} else {
  console.log(`AUDITORIA_TERMOS_VISIVEIS: PASS (${forbidden.length} termos, ${roots.length} raízes)`);
}
