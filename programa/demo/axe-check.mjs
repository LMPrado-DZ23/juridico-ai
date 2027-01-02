import { toggleThemeForTest, setThemeForTest, navigateForTest } from "./test-theme.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const candidates = [
  path.resolve(here, "../desktop/node_modules"),
  path.resolve(here, "../../../../programa/desktop/node_modules"),
];
const desktop = candidates.find(dir => fs.existsSync(path.join(dir, "playwright-core/index.mjs")));
const axe = [
  path.resolve(here, "../frontend/node_modules/axe-core/axe.min.js"),
  path.resolve(here, "../../../../programa/frontend/node_modules/axe-core/axe.min.js"),
].find(file => fs.existsSync(file));
assert.ok(desktop && axe, "Instale as dependências fixadas do desktop e frontend.");
const { _electron } = await import(pathToFileURL(path.join(desktop, "playwright-core/index.mjs")).href);
const app = await _electron.launch({
  executablePath: path.join(desktop, "electron/dist", process.platform === "win32" ? "electron.exe" : "electron"),
  args: [here], cwd: here,
});
try {
  const page = await app.firstWindow();
  // Test harness injects the locally installed, lockfile-pinned axe engine.
  await page.evaluate(fs.readFileSync(axe, "utf8"));
  const failures = [];
  async function audit(name) {
    const violations = await page.evaluate(async () => (await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
    })).violations.map(v => ({ id: v.id, impact: v.impact, targets: v.nodes.map(n => n.target) })));
    console.log(name, JSON.stringify(violations));
    failures.push(...violations.map(v => ({ screen: name, ...v })));
  }
  await page.locator('.sidebar [data-route="ativar"]').click();
  await audit("Primeiro uso claro");
  await toggleThemeForTest(page,"ativar");
  await audit("Primeiro uso escuro");
  await toggleThemeForTest(page,"ativar");
  await page.locator('[data-action="continue"]').click();
  for (const theme of ["claro", "escuro"]) {
    await setThemeForTest(page,theme);
    for (const route of ["inicio", "casos", "novo", "ativar", "caso/documentos", "caso/sofia",
      "caso/inventario", "config/ia", "config/servidor"]) {
      await page.locator('[data-action="search"]').click();
      await page.locator('.modal [data-route="' + route + '"]').click();
      await audit(route + " " + theme);
      if (route === "caso/documentos") {
        await page.locator('[data-page="23"]').first().click();
        await audit("Folha dos autos " + theme);
        await page.keyboard.press("Escape");
      }
    }
    for (const route of ["escritorio/gestao", "escritorio/sustentacao", "config/integracoes",
      "config/perfil", "config/copia", "config/auditoria", "config/dados", "config/ajuda", "config/sobre",
      "biblioteca", "tabela", "estudio", "timbrado", "roteiros", "contratos", "regras"]) {
      await page.locator('[data-action="search"]').click();
      await page.locator('.modal [data-route="' + route + '"]').click();
      await audit(route + " " + theme);
    }
    await page.locator('[data-action="search"]').click();
    await audit("Busca " + theme);
    await page.keyboard.press("Escape");
  }
  assert.deepEqual(failures, [], "Foram encontradas violações de acessibilidade.");
} finally {
  await app.close();
}
