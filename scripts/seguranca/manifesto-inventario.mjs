import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const digest = bytes => createHash("sha256").update(bytes).digest("hex");
export function gerarManifesto(sha, inventarioBytes, bomBytes) {
  if (typeof sha !== "string" || !/^[0-9a-f]{40}$/.test(sha)) throw Error("SHA inválido.");
  const inventario = JSON.parse(inventarioBytes.toString());
  const bom = JSON.parse(bomBytes.toString());
  if (inventario.formato !== "dz23-inventario-lockfiles" || inventario.versao !== 1 ||
      bom.bomFormat !== "CycloneDX" || bom.specVersion !== "1.5" ||
      !bom.metadata?.properties?.some(p => p.name === "dz23:commit:sha" && p.value === sha)) {
    throw Error("Artefatos incompatíveis com o SHA.");
  }
  return { versao: 1, sha, artefatos: {
    inventario: { sha256: digest(inventarioBytes) },
    cyclonedx: { sha256: digest(bomBytes) }
  } };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    const sha = process.env.DZ23_COMMIT_SHA;
    const checkout = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    if (!sha || sha !== checkout || process.argv.length !== 4) throw Error("Checkout divergente.");
    const manifesto = gerarManifesto(sha, readFileSync(process.argv[2]), readFileSync(process.argv[3]));
    process.stdout.write(JSON.stringify(manifesto, null, 2) + "\n");
  } catch {
    process.stderr.write("Falha ao vincular inventário ao checkout e aos artefatos.\n");
    process.exitCode = 1;
  }
}
