import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const desktopRoot = path.resolve(import.meta.dirname, "../..");
const repoRoot = path.resolve(desktopRoot, "../..");
const termsPath = path.join(desktopRoot, "scripts", "dz23", "termos-proibidos-visiveis.json");
const forbidden = JSON.parse(fs.readFileSync(termsPath, "utf8"));
const roots = [
  path.join(desktopRoot, "src"),
  path.join(repoRoot, "frontend", "src"),
  path.join(repoRoot, "word-addin", "src"),
  path.join(repoRoot, "docs", "plano", "telas", "Estados.html"),
];
const extensions = new Set([".html", ".js", ".cjs", ".mjs", ".jsx", ".ts", ".tsx", ".mts", ".cts"]);
const visibleProperty = "(?:textContent|innerText|label|title|description|placeholder|aria-label|alt|helperText|emptyState|error|message|children)";
const visibleAssignments = new RegExp(
  `(?:${visibleProperty}|[\\\"']${visibleProperty}[\\\"'])\\s*[:=]\\s*([\\\"'\\\`])([\\s\\S]*?)\\1`,
  "g",
);
const findings = [];

function filesUnder(target) {
  if (!fs.existsSync(target)) return [];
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

function candidateText(source, extension) {
  if (extension === ".html") return htmlVisible(source);
  const candidates = [];
  for (const match of source.matchAll(visibleAssignments)) candidates.push(match[2]);
  for (const match of source.matchAll(/>\s*([^<>{}]*?\S[^<>{}]*?)\s*</gs)) candidates.push(match[1]);
  return candidates.join("\n");
}

for (const file of roots.flatMap(filesUnder)) {
  const extension = path.extname(file).toLowerCase();
  const source = fs.readFileSync(file, "utf8");
  const candidates = candidateText(source, extension);
  for (const term of forbidden) {
    const pattern = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}\\b`, "i");
    if (pattern.test(candidates)) {
      const relative = path.relative(repoRoot, file).replaceAll(path.sep, "/");
      findings.push(`${relative}: termo proibido visível ${JSON.stringify(term)}`);
    }
  }
}

if (findings.length) {
  console.error("AUDITORIA_TERMOS_VISIVEIS: FAIL");
  for (const finding of findings) console.error(`- ${finding}`);
  process.exitCode = 1;
} else {
  console.log(`AUDITORIA_TERMOS_VISIVEIS: PASS (${forbidden.length} termos, ${roots.length} raízes)`);
}
