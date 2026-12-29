import assert from "node:assert/strict";
import { _electron as electron } from "../desktop/node_modules/playwright-core/index.mjs";

const requests = [];
const errors = [];
const app = await electron.launch({
  executablePath: "../desktop/node_modules/electron/dist/electron.exe",
  args: ["."],
});

try {
  const page = await app.firstWindow();
  page.on("request", request => requests.push(request.url()));
  page.on("pageerror", error => errors.push(error.message));
  await page.getByRole("heading", { name: "Olá, Marina" }).waitFor();

  assert.equal(await page.title(), "DZ23 Jurídico.IA: prévia do programa");
  assert.equal(await page.locator("#menu .topo img[alt='DZ23 Jurídico.IA']").count(), 1);
  assert.match(await page.locator("#rod").innerText(), /Demonstração com dados inventados/);
  assert.equal(await page.locator("#menu button[data-go]").count(), 22);

  await page.locator('[data-act="busca"]').click();
  await page.locator("#q").waitFor();
  assert.equal(await page.locator("#res button[data-go]").count(), 217);
  await page.locator("#res button[data-go]").last().click();
  await page.locator("#tela h1").waitFor();
  assert.equal(await page.locator("#tela h1").innerText(), "Processo grande");

  await page.locator('[data-go="casos"]').first().click();
  await page.getByRole("heading", { name: "Casos" }).waitFor();
  await page.locator('[data-act="busca"]').click();
  await page.locator("#q").fill("Perfil e segurança");
  await page.locator('#res button[data-go="config/perfil"]').click();
  await page.getByRole("heading", { name: "Perfil e segurança" }).waitFor();
  await page.locator('[data-act="tema"]').click();
  assert.equal(await page.locator("html").getAttribute("data-tema"), "escuro");
  await page.locator('[data-act="tema"]').click();
  assert.equal(await page.locator("html").getAttribute("data-tema"), "claro");

  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  console.log("Electron AP-19a E2E: prévia oficial, 217 telas, busca, navegação, tema e ausência de rede passaram");
} finally {
  await app.close();
}
