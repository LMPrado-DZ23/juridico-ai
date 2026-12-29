import assert from "node:assert/strict";
import { _electron as electron } from "../desktop/node_modules/playwright-core/index.mjs";

const app = await electron.launch({
  executablePath: "../desktop/node_modules/electron/dist/electron.exe",
  args: ["."],
});

try {
  const page = await app.firstWindow();
  await page.getByText("Demonstração com dados inventados").first().waitFor();
  const openRoute = async route => {
    const side = page.locator(`.sidebar button[data-route="${route}"]`);
    if (await side.count()) { await side.first().click(); return; }
    await page.locator("button.search-button").click();
    await page.locator(`.modal button[data-route="${route}"]`).first().click();
  };
  for (const [route, heading] of [["inicio", "Olá, Marina."], ["casos", "Casos e autos"], ["novo", "Criar um caso"], ["ativar", "Como você quer usar o programa?"], ["config-servidor", "Servidor do escritório"]]) {
    await openRoute(route);
    await page.getByRole("heading", { name: heading }).waitFor();
  }
  await openRoute("inicio");
  await page.locator('textarea[aria-label="Pedido para Sofia"]').waitFor();
  await page.getByRole("heading", { name: "Por onde começar" }).waitFor();
  for (const [route, heading] of [["caso/documentos", "Autos e documentos"], ["caso/sofia", "Sofia no caso"], ["caso/inventario", "Inventário dos autos"], ["caso/provas", "Provas e alegações"], ["caso/angulos", "Todos os ângulos"], ["caso/debate", "Sala de debate"], ["caso/pedidos", "Pedidos possíveis"], ["caso/peca", "Réplica em revisão"], ["aprovacoes", "Fila de aprovação"], ["pronta", "Peça pronta para protocolo"]]) {
    await openRoute(route);
    await page.getByRole("heading", { name: heading }).waitFor();
  }
  const routes = await page.evaluate(() => window.DZ23_ROUTE_CATALOG.map(screen => screen.id));
  for (const route of routes) {
    await openRoute(route);
    await page.locator("main h1").waitFor();
  }
  await openRoute("tribunal");
  await page.getByRole("heading", { name: "Escolha a sessão" }).waitFor();
  assert.equal(await page.locator('button[data-route^="sessao/"]').count(), 17);
  await openRoute("areas");
  await page.getByRole("heading", { name: "Escolha uma área" }).waitFor();
  assert.equal(await page.locator('button[data-route^="area/"]').count(), 50);
  await page.locator("button.search-button").click();
  await page.getByRole("dialog", { name: "Buscar no programa" }).waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Alternar tema" }).click();
  assert.equal(await page.locator("body").getAttribute("data-theme"), "escuro");
  console.log("Electron AP-19a E2E: rotas, busca, Escape e tema passaram");
} finally {
  await app.close();
}
