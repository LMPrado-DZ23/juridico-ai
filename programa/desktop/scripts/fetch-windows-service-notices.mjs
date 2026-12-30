// Fetch license notices for the Windows stack built from EDB/PostgREST/GoTrue.
// The macOS stack uses a different PostgreSQL distributor and keeps its own
// notice contract in fetch-service-notices.mjs.
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const VERSION = /^\d+\.\d+(?:\.\d+)?(?:-[A-Za-z0-9.-]+)?$/;
const TAG = /^v[\d.]+$/;
const COMMIT = /^[0-9a-f]{40}$/;
const EXPECTED_SHA256 = new Map([
  ["postgresql-COPYRIGHT", "3d6af92ff8a4c2cdf69afb1cf44edea727922f5cd0cf8b5f72b11cdecac8fdfd"],
  ["postgrest-LICENSE", "9581b7c80c9fc84b79b98985821c7e5e4ce01706287e2c7a7b64aa8eeb85d227"],
  ["gotrue-LICENSE", "68c80ef00664ea62a2c6f38c0ef044497caacc6648a8bd92eec7fdb81e01f904"],
]);

function entries(pgPackage, postgrest, gotrue, gotrueCommit) {
  if (!VERSION.test(pgPackage) || !TAG.test(postgrest) || !TAG.test(gotrue) || !COMMIT.test(gotrueCommit)) {
    throw new Error("Windows service notice versions are invalid");
  }
  const pg = pgPackage.match(/^(\d+)\.(\d+)/);
  return [
    ["postgresql-COPYRIGHT", "PostgreSQL", `${pg[1]}.${pg[2]}`, `REL_${pg[1]}_${pg[2]}`, "COPYRIGHT"],
    ["postgrest-LICENSE", "PostgREST", postgrest, postgrest, "LICENSE"],
    ["gotrue-LICENSE", "Supabase Auth / GoTrue", gotrue, gotrueCommit, "LICENSE"],
  ].map(([filename, component, version, ref, file]) => {
    const repository = component === "PostgreSQL" ? "postgres/postgres"
      : component === "PostgREST" ? "PostgREST/postgrest" : "supabase/auth";
    return {
      filename, component, version,
      source: `https://github.com/${repository}/tree/${ref}`,
      notice: `https://raw.githubusercontent.com/${repository}/${ref}/${file}`,
    };
  });
}

export async function fetchWindowsServiceNotices(destination, versions, fetchImpl = fetch) {
  const sources = [];
  await fs.mkdir(destination, { recursive: true });
  for (const entry of entries(...versions)) {
    const response = await fetchImpl(entry.notice, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`Could not fetch ${entry.component} notice (${response.status})`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < 100 || bytes.length > 256 * 1024 || bytes.toString("utf8").includes("<html")) {
      throw new Error(`Invalid upstream notice for ${entry.component}`);
    }
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    if (sha256 !== EXPECTED_SHA256.get(entry.filename)) {
      throw new Error(`Pinned notice hash mismatch for ${entry.component}`);
    }
    const tmp = path.join(destination, `${entry.filename}.tmp`);
    await fs.writeFile(tmp, bytes);
    await fs.rename(tmp, path.join(destination, entry.filename));
    sources.push({ ...entry, sha256 });
  }
  await fs.writeFile(path.join(destination, "sources.json"), JSON.stringify({ formatVersion: 1, sources }, null, 2) + "\n");
  return sources;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [destination, ...versions] = process.argv.slice(2);
  if (!destination || versions.length !== 4) throw new Error("Usage: fetch-windows-service-notices.mjs DEST PG POSTGREST GOTRUE COMMIT");
  const sources = await fetchWindowsServiceNotices(destination, versions);
  console.log(`Fetched ${sources.length} Windows service notices into ${destination}`);
}
