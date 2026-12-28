import { spawnSync } from "node:child_process";
import { cp, mkdtemp, readFile, readdir, rm, mkdir, copyFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(import.meta.url);
const vite = join(dirname(require.resolve("vite/package.json")), "bin", "vite.js");
function run(script, args, env = process.env) {
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: root,
    env,
    stdio: "inherit",
  });
  if (result.error || result.status !== 0)
    throw result.error ?? new Error(`Build falhou com código ${result.status}.`);
}

async function copyAssets(source, destination) {
  await mkdir(destination, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const from = join(source, entry.name);
    const to = join(destination, entry.name);
    if (entry.isDirectory()) await copyAssets(from, to);
    else if (entry.isFile()) {
      const existing = await readFile(to).catch((error) => {
        if (error.code === "ENOENT") return null;
        throw error;
      });
      const content = await readFile(from);
      if (existing && !existing.equals(content)) {
        throw new Error(`Conflito entre artefatos do build: ${entry.name}`);
      }
      if (!existing) await copyFile(from, to);
    } else throw new Error("Tipo de arquivo inesperado no build estático.");
  }
}

const temp = await mkdtemp(join(tmpdir(), "dz23-ssg-"));
try {
  run(vite, ["build"], { ...process.env, DZ23_PRERENDER_STAGE: "1" });
  run(join(root, "scripts", "public-hydration.mjs"), [
    join(root, "dist", "client"),
    join(root, "ssg-pages.json"),
  ]);
  run(join(root, "scripts", "verificar-ssg.mjs"), [join(root, "dist", "client")]);
  await cp(join(root, "dist", "client"), join(temp, "client"), { recursive: true });
  const env = { ...process.env };
  delete env.DZ23_PRERENDER_STAGE;
  run(vite, ["build"], env);
  await copyAssets(join(temp, "client"), join(root, ".output", "public"));
  run(join(root, "scripts", "verificar-ssg.mjs"), [join(root, ".output", "public")]);
} finally {
  // Só remove o diretório temporário criado por esta execução.
  if (
    dirname(resolve(temp)) === resolve(tmpdir()) &&
    temp.startsWith(join(tmpdir(), "dz23-ssg-"))
  ) {
    await rm(temp, { recursive: true, force: true });
  }
}
