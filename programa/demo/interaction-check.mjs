import { toggleThemeForTest, setThemeForTest, navigateForTest } from "./test-theme.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const modules = [
  path.resolve(here, "../desktop/node_modules"),
  path.resolve(here, "../../../../programa/desktop/node_modules"),
].find(dir => fs.existsSync(path.join(dir, "playwright-core/index.mjs")) &&
  fs.existsSync(path.join(dir, "electron")));
assert.ok(modules, "Playwright e Electron precisam estar instalados no desktop");
const { _electron: electron } = await import(pathToFileURL(path.join(modules, "playwright-core/index.mjs")).href);
const executablePath = path.join(modules, "electron/dist", process.platform === "win32" ? "electron.exe" : "electron");
const app = await electron.launch({ executablePath, args: [here], cwd: here });
const failures = [];
try {
  const page = await app.firstWindow();
  page.setDefaultTimeout(4000);
  const action = name => page.locator('[data-action="' + name + '"]');
  const nav = route => page.locator('.sidebar [data-route="' + route + '"]').click();
  const focused = locator => locator.evaluate(el => el === document.activeElement);
  async function check(name, run) {
    try {
      await run();
      console.log("PASS", name);
    } catch (error) {
      failures.push(name);
      console.error("FAIL", name, String(error.message), String(error.stack).split("\n").slice(1, 3).join("\n"));
    } finally {
      if (await page.getByRole("dialog").count()) await page.keyboard.press("Escape");
    }
  }
  await check("Primeiro uso local e retorno da opção escritório", async () => {
    await nav("ativar");
    const local = page.getByRole("radio", { name: /Só neste computador/i });
    await local.waitFor();
    assert.equal(await local.isChecked(), true, "Opção local deve estar selecionada");
    await page.getByRole("radio", { name: /Servidor do escritório/i }).check();
    await action("continue").click();
    await page.getByRole("button", { name: /Usar só neste computador/i }).click();
    assert.equal(await local.isChecked(), true, "Opção local deve estar selecionada");
    await action("continue").click();
    await page.getByRole("heading", { name: "Olá, Marina" }).waitFor();
  });
  await check("Rascunho da Sofia sobrevive a avisos, tema e busca", async () => {
    await nav("inicio");
    const composer = page.locator(".composer textarea");
    await composer.fill("Rascunho de teste");
    await action("documents").click();
    assert.equal(await composer.inputValue(), "Rascunho de teste");
    await toggleThemeForTest(page,"inicio");
    assert.equal(await composer.inputValue(), "Rascunho de teste");
    await action("search").click();
    await page.keyboard.press("Escape");
    assert.equal(await composer.inputValue(), "Rascunho de teste");
    await toggleThemeForTest(page,"inicio");
    await composer.fill("");
  });
  await check("Todas as linhas de casos abrem o caso correto após filtros", async () => {
    await nav("casos");
    const expected = ["Helena Duarte contra Loja Norte Eletro", "Carlos Mota contra Banco Exemplo",
      "Associação Vila Clara contra Operadora Exemplo", "Rita Campos contra Viação Exemplo",
      "Pedro Alves contra Loja Exemplo", "Lúcia Nunes contra Móveis Exemplo",
      "Ação penal de exemplo, briga em um bar", "Ana Exemplo contra Fábrica Exemplo",
      "José Exemplo contra o órgão previdenciário", "Mercado Exemplo contra o Fisco estadual"];
    for (const filter of ["Meus", "Com prazo", "Lendo os autos", "Todos"]) {
      await page.locator('[data-filter="' + filter + '"]').click();
      const rows = page.locator("main tbody tr");
      assert.ok(await rows.count() > 0, "Filtro sem linhas: " + filter);
      const titles = await rows.locator("td:first-child").allTextContents();
      for (const raw of titles) {
        const name = raw.trim();
        const row = page.locator("main tbody tr").filter({ hasText: name });
        const link = row.getByRole("button", { name, exact: true });
        assert.equal(await link.count(), 1, "Caso sem botão acessível: " + name);
        await link.click();
        await page.getByRole("heading", { name, exact: true }).waitFor();
        await nav("casos");
        await page.locator('[data-filter="' + filter + '"]').click();
      }
      if (filter === "Todos") assert.deepEqual(titles.map(x => x.trim()), expected);
    }
  });
  await check("Edição de novo caso preservada após navegação", async () => {
    await nav("casos");
    await page.getByRole("button", { name: "Novo caso", exact: true }).click();
    const client = page.getByLabel("Cliente", { exact: true });
    const party = page.getByLabel("Parte contrária", { exact: true });
    const facts = page.getByLabel(/O que aconteceu/);
    await client.fill("Cliente sintético de teste");
    await party.fill("Parte sintética de teste");
    await facts.fill("Relato sintético de teste");
    await nav("inicio");
    await nav("casos");
    await page.getByRole("button", { name: "Novo caso", exact: true }).click();
    assert.equal(await client.inputValue(), "Cliente sintético de teste");
    assert.equal(await party.inputValue(), "Parte sintética de teste");
    assert.equal(await facts.inputValue(), "Relato sintético de teste");
  });

  await check("Casos criados mantêm identidade e atalho de Helena", async () => {
    for (const name of ["Primeiro sintético","Segundo sintético"]) {
      await nav("casos");
      await page.getByRole("button",{name:"Novo caso",exact:true}).click();
      await page.getByLabel("Cliente",{exact:true}).fill(name);
      await page.getByLabel("Parte contrária",{exact:true}).fill("Parte de teste");
      await page.getByRole("button",{name:"Criar o caso",exact:true}).click();
    }
    await nav("caso/documentos");
    await page.getByRole("heading",{name:/Helena Duarte/}).waitFor();
    await nav("casos");
    for (const name of ["Primeiro sintético contra Parte de teste","Segundo sintético contra Parte de teste"]) {
      await page.getByRole("button",{name,exact:true}).click();
      await page.getByRole("heading",{name,exact:true}).waitFor();
      await nav("casos");
    }
  });
  await check("Busca contém foco e Escape restaura o acionador", async () => {
    const trigger = action("search");
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    for (const key of ["Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab"]) {
      await page.keyboard.press(key);
      assert.ok(await dialog.evaluate(el => el.contains(document.activeElement)), "Foco saiu do diálogo");
    }
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.ok(await focused(trigger), "Foco não voltou ao botão de busca");
  });
  await check("Botões de ícone possuem nome acessível", async () => {
    for (const name of ["menu", "search"]) {
      const button = action(name);
      assert.equal(await button.getAttribute("aria-label") ? true : false, true, "Sem aria-label: " + name);
    }
    await action("search").click();
    try {
      assert.ok(await page.getByRole("dialog").getByRole("button", { name: /fechar/i }).count(), "Fechar busca sem nome acessível");
    } finally { await page.keyboard.press("Escape"); }
  });
  await check("Menu recolhido conserva nomes acessíveis", async () => {
    await action("menu").click();
    try {
      for (const name of ["Sofia", "Casos", "Configurações"]) {
        assert.equal(await page.locator(".sidebar").getByRole("button", { name, exact: true }).count(), 1, name);
      }
    } finally { await action("menu").click(); }
  });
  await check("Tema preserva foco ao usar teclado", async () => {
    await navigateForTest(page,"config/perfil");
    const theme = action("theme");
    await theme.focus();
    await page.keyboard.press("Enter");
    assert.ok(await focused(theme), "Foco perdido ao alternar tema");
    await page.keyboard.press("Enter");
  });
  await check("Primeiro uso e endereço preservados ao reconstruir", async () => {
    await nav("ativar");
    const office = page.getByRole("radio", { name: /Servidor do escritório/ });
    await office.check();
    await toggleThemeForTest(page,"ativar");
    assert.equal(await office.isChecked(), true);
    await action("continue").click();
    const server = page.getByLabel("Endereço do servidor");
    await server.fill("https://exemplo.invalid");
    await toggleThemeForTest(page,"config/servidor");
    assert.equal(await server.inputValue(), "https://exemplo.invalid");
    await action("search").click();
    await page.keyboard.press("Escape");
    assert.equal(await server.inputValue(), "https://exemplo.invalid");
    await toggleThemeForTest(page,"config/servidor");
  });
  await check("Folha abre com foco e retorna ao acionador", async () => {
    await nav("casos");
    await page.getByRole("button", { name: /Helena Duarte contra Loja Norte Eletro/ }).click();
    const source = page.locator('[data-page="23"]').first();
    await source.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Folha dos autos" });
    await dialog.waitFor();
    assert.match(await dialog.innerText(), /Data da compra: 10\/11\/2025/);
    await dialog.getByRole("button", { name: "Fechar documento" }).evaluate(el => {
      if (el !== document.activeElement) throw new Error("Foco no diálogo: " + document.activeElement?.outerHTML.slice(0, 250));
    });
    await page.keyboard.press("Tab");
    assert.ok(await dialog.evaluate(el => el.contains(document.activeElement)));
    await page.keyboard.press("Escape");
    assert.ok(await focused(source));
    await page.getByRole("button", { name: "Perguntar à Sofia" }).click();
    assert.ok(await focused(page.getByRole("heading", { name: "Sofia", exact: true })));
    assert.equal(await page.locator('nav .tab[aria-current="page"]').count(), 1);
  });
  await check("Filtro preserva foco ao usar teclado", async () => {
    await nav("casos");
    const filter = page.locator('[data-filter="Meus"]');
    await filter.focus();
    await page.keyboard.press("Enter");
    assert.ok(await focused(filter), "Foco perdido ao filtrar");
    assert.equal(await filter.getAttribute("aria-pressed"), "true");
  });
  await check("Menu mantém posição ao alterar o tema", async () => {
    await nav("inicio");
    const menu=page.locator(".nav");
    const before=await menu.evaluate(el=>{el.scrollTop=200;return el.scrollTop;});
    assert.ok(before>0);
    await toggleThemeForTest(page,"inicio");
    assert.equal(await menu.evaluate(el=>el.scrollTop),before);
    await toggleThemeForTest(page,"inicio");
  });
  await check("Zoom de 200% sem rolagem horizontal da página", async () => {
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.setZoomFactor(2));
    try {
      assert.equal(await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.getZoomFactor()), 2);
      for (const route of ["inicio", "casos"]) {
        await nav(route);
        const dimensions = await page.evaluate(() => ({
          viewport: document.documentElement.clientWidth,
          document: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
        }));
        assert.ok(Math.max(dimensions.document, dimensions.body) <= dimensions.viewport + 1,
          "Overflow em " + route + ": " + JSON.stringify(dimensions));
      }
    } finally {
      await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.setZoomFactor(1));
    }
  });
} finally {
  await app.close();
}
if (failures.length) {
  console.error("Verificações reprovadas:", failures.length, failures.join(" | "));
  process.exitCode = 1;
}
