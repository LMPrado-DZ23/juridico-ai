import { navigateForTest } from "./test-theme.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const desktopCandidates = [
  path.resolve(here, "../desktop/node_modules"),
  // Dependências compartilhadas com a árvore principal durante o desenvolvimento.
  path.resolve(here, "../../../../programa/desktop/node_modules"),
];
const modules = desktopCandidates.find(dir =>
  fs.existsSync(path.join(dir, "playwright-core/index.mjs")) &&
  fs.existsSync(path.join(dir, "electron")));
assert.ok(modules, "Playwright e Electron precisam estar instalados no desktop");
const { _electron: electron } = await import(pathToFileURL(path.join(modules, "playwright-core/index.mjs")).href);
const executablePath = path.join(modules, "electron/dist", process.platform === "win32" ? "electron.exe" : "electron");

const app = await electron.launch({ executablePath, args: [here], cwd: here });
try {
  const page = await app.firstWindow();
  const external = [];
  page.on("request", request => {
    if (/^https?:|^wss?:/i.test(request.url())) external.push(request.url());
  });
  await page.context().route(/^https?:|^wss?:/i, route => route.abort());
  await page.getByRole("heading", { name: "Olá, Marina" }).waitFor();
  const composer = page.locator(".composer textarea");
  await composer.waitFor();
  await composer.fill("Pergunta demonstrativa");
  assert.equal(await composer.inputValue(), "Pergunta demonstrativa");
  await page.getByText("Demonstração com dados inventados").first().waitFor();

  async function navigate(label) {
    await page.locator(".sidebar .nav-item").filter({ hasText: new RegExp("^" + label + "$", "i") }).click();
  }
  await navigate("Casos");
  const caseLink = page.getByText("Helena Duarte contra Loja Norte Eletro", { exact: false }).first();
  await caseLink.click();
  const groups = page.locator(".tab-groups .tab");
  assert.ok(await groups.count() > 0, "A ficha deve oferecer grupos de abas");
  const groupRoutes = await groups.evaluateAll(nodes => nodes.map(node => node.dataset.route));
  for (const route of groupRoutes) {
    await page.locator('.tab-groups .tab[data-route="' + route + '"]').click();
    const tabs = page.locator('nav .tab');
    const routes = await tabs.evaluateAll(nodes => nodes.map(node => node.dataset.route));
    assert.ok(routes.length > 0, "O grupo deve oferecer abas");
    for (const tabRoute of routes) {
      const tab = page.locator('nav .tab[data-route="' + tabRoute + '"]');
      await tab.click();
      assert.match(await tab.getAttribute("class"), /active/);
    }
  }
  await navigate("Sofia");
  await page.locator(".composer textarea").waitFor();
  await navigate("Configurações");
  await page.getByRole("heading", { name: "Contas de IA" }).first().waitFor();

  await page.locator(".search-button").click();
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await page.keyboard.press("Control+k");
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Escape");

  await navigateForTest(page,"config/perfil");
  const theme = page.locator("[data-action=theme]");
  const initial = await page.locator("body").getAttribute("data-theme");
  await theme.click();
  assert.notEqual(await page.locator("body").getAttribute("data-theme"), initial);
  await theme.click();
  assert.equal(await page.locator("body").getAttribute("data-theme"), initial);
  assert.deepEqual(external, [], "A demonstração não deve iniciar conexões externas");
  console.log("AP-19a Electron PASS: início, navegação, abas, busca, tema e ausência de rede externa");
} finally {
  await app.close();
}
