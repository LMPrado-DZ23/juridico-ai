import assert from "node:assert/strict";
import { _electron as electron } from "../desktop/node_modules/playwright-core/index.mjs";

const app = await electron.launch({
  executablePath: "../desktop/node_modules/electron/dist/electron.exe",
  args: ["."],
});

try {
  const page = await app.firstWindow();
  await page.getByText("Demonstração com dados inventados").first().waitFor();
  for (const [label, heading] of [["Sofia", "Olá, eu sou a Sofia."], ["Casos", "Casos e autos"], ["Novo caso", "Criar um caso"], ["Primeiro uso", "Como você quer usar o programa?"], ["Servidor do escritório", "Servidor do escritório"]]) {
    await page.locator(".sidebar").getByRole("button", { name: label, exact: true }).first().click();
    await page.getByRole("heading", { name: heading }).waitFor();
  }
  for (const [label, heading] of [["Autos", "Autos e documentos"], ["Sofia do caso", "Sofia no caso"], ["Inventário", "Inventário dos autos"], ["Provas", "Provas e alegações"], ["Ângulos", "Todos os ângulos"], ["Debate", "Sala de debate"], ["Pedidos", "Pedidos possíveis"], ["Peça", "Réplica em revisão"], ["Aprovações", "Fila de aprovação"], ["Peça pronta", "Peça pronta para protocolo"]]) {
    await page.locator(".sidebar").getByRole("button", { name: label, exact: true }).click();
    await page.getByRole("heading", { name: heading }).waitFor();
  }
  const routes = await page.evaluate(() => window.DZ23_ROUTE_CATALOG.map(screen => screen.id));
  for (const route of routes) {
    await page.locator(`.sidebar button[data-route="${route}"]`).first().click();
    await page.locator("main h1").waitFor();
  }
  await page.locator('.sidebar button[data-route="tribunal"]').first().click();
  await page.getByRole("heading", { name: "Escolha a sessão" }).waitFor();
  assert.equal(await page.locator('.sidebar button[data-route^="sessao/"]').count(), 17);
  await page.locator('.sidebar button[data-route="areas"]').first().click();
  await page.getByRole("heading", { name: "Escolha uma área" }).waitFor();
  assert.equal(await page.locator('.sidebar button[data-route^="area/"]').count(), 50);
  await page.locator("button.search-button").click();
  await page.getByRole("dialog", { name: "Buscar no programa" }).waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Alternar tema" }).click();
  assert.equal(await page.locator("body").getAttribute("data-theme"), "escuro");
  console.log("Electron AP-19a E2E: rotas, busca, Escape e tema passaram");
} finally {
  await app.close();
}
