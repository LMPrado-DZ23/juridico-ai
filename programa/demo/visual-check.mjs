import { exclusionGeometry, pixelDifference } from "./visual-metrics.mjs";
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const here = path.dirname(fileURLToPath(import.meta.url));
const candidates = [
  path.resolve(here, "../desktop/node_modules"),
  path.resolve(here, "../../../../programa/desktop/node_modules"),
];
const modules = candidates.find(dir =>
  existsSync(path.join(dir, "playwright-core/index.mjs")) &&
  existsSync(path.join(dir, "electron")));
if (!modules) throw new Error("Playwright e Electron precisam estar instalados no desktop");
const { _electron: electron } = await import(pathToFileURL(path.join(modules, "playwright-core/index.mjs")).href);
// The PNG decoder ships with the lockfile-pinned Playwright distribution.
const require = createRequire(import.meta.url);
const { PNG } = require(path.join(modules, "playwright-core/lib/utilsBundle.js"));
const executablePath = path.join(modules, "electron/dist", process.platform === "win32" ? "electron.exe" : "electron");
const reference = path.resolve(here, "../../docs/plano/telas/PREVIA_APP.html");
if (!existsSync(reference)) throw new Error("Prévia oficial local ausente");
const output = await fs.mkdtemp(path.join(os.tmpdir(), "dz23-ap19a-visual-"));
const sizes = [[1440, 900], [1024, 768]];
const homeSelectors = {
  menu: ["#menu", ".sidebar"],
  cabecalho: ["#cab", ".topbar"],
  inicio: [".ini", ".sofia-home"],
  saudacao: [".oi h1", ".sofia-intro h1"],
  editor: [".comp", ".composer"],
};
const screenSelectors = {
  menu: ["#menu", ".sidebar"],
  cabecalho: ["#cab", ".topbar"],
  titulo: ["#tela h1", "main h1"],
  conteudo: ["#tela", ".content"],
};
async function measure(page, side, route) {
  const selectors = route === "inicio" ? homeSelectors : screenSelectors;
  return page.evaluate(pairs => {
    const result = { viewport: { width: innerWidth, height: innerHeight }, elements: {} };
    for (const [name, selector] of pairs) {
      const el = document.querySelector(selector);
      if (!el) { result.elements[name] = null; continue; }
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      result.elements[name] = {
        x: rect.x, y: rect.y, width: rect.width, height: rect.height,
        background: style.backgroundColor, color: style.color,
        fontFamily: style.fontFamily, fontSize: style.fontSize,
      };
    }
    return result;
  }, Object.entries(selectors).map(([name, pair]) => [name, pair[side]]));
}
const reports = [];
function stripReferenceChrome(buffer, width, height) {
  const source = PNG.sync.read(buffer);
  if (source.width !== width || source.height !== height + 36) throw new Error("Dimensão inesperada da prévia.");
  const target = new PNG({ width, height });
  PNG.bitblt(source, target, 0, 36, width, height, 0, 0);
  return PNG.sync.write(target);
}
const app = await electron.launch({ executablePath, args: [here], cwd: here });
try {
  const home = await app.firstWindow();
  await home.getByRole("heading", { name: "Olá, Marina" }).waitFor();
  const referenceWindow = app.waitForEvent("window");
  await app.evaluate(({ BrowserWindow }, url) => {
    const win = new BrowserWindow({
      show: true, useContentSize: true,
      webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
    });
    void win.loadURL(url);
  }, pathToFileURL(reference).href);
  const ref = await referenceWindow;
  await ref.locator(".ini h1").waitFor();
  const screens = ["inicio", "casos", "novo", "ativar", "caso/documentos", "caso/sofia",
    "caso/inventario", "config/ia", "config/servidor"];
  for (const [width, height] of sizes) {
    // Dimensiona a área de conteúdo, independentemente da moldura e do menu nativos.
    await app.evaluate(({ BrowserWindow }, size) => {
      for (const win of BrowserWindow.getAllWindows()) {
        const reference = win.webContents.getURL().includes("PREVIA_APP.html");
        win.setContentSize(size.width, size.height + (reference ? 36 : 0));
      }
    }, { width, height });
    for (const theme of ["claro", "escuro"]) {
      for (const route of screens) {
      await home.locator('[data-action="search"]').click();
      await home.locator('.modal [data-route="' + route + '"]').click();
      // Primeiro uso local corresponde à primeira etapa de preparação da prévia.
      const referenceRoute = route === "ativar" ? "comeco" : route;
      await ref.evaluate(route => { location.hash = route; }, referenceRoute);
      await ref.waitForFunction(route => typeof rota !== "undefined" && rota === route, referenceRoute);
      const current = await home.locator("body").getAttribute("data-theme");
      if (current !== theme) await home.locator("[data-action=theme]").click();
      await ref.evaluate(theme => {
        if ((document.documentElement.dataset.tema || "claro") !== theme) {
          document.documentElement.dataset.tema = theme;
          desenha();
        }
      }, theme);
      await Promise.all([home, ref].map(page => page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(Array.from(document.images, img => img.decode().catch(() => {})));
      })));
      const name = width + "x" + height + "-" + theme + "-" + route.replaceAll("/", "_");
      await Promise.all([home, ref].map(page => page.mouse.move(1, 1)));
      const refPng = await ref.screenshot({ path: path.join(output, name + "-previa.png"), animations: "disabled" });
      const appPng = await home.screenshot({ path: path.join(output, name + "-electron.png"), animations: "disabled" });
      const normalized = stripReferenceChrome(refPng, width, height);
      await fs.writeFile(path.join(output, name + "-previa-sem-moldura.png"), normalized);
      const geometry = await exclusionGeometry(ref, home);
      const pixels = pixelDifference(normalized, appPng, geometry, PNG);
      const selectors = route === "inicio" ? homeSelectors : screenSelectors;
      const previa = await measure(ref, 0, route);
      for (const element of Object.values(previa.elements)) if (element) element.y -= 36;
      const electronHome = await measure(home, 1, route);
      const deltas = {};
      for (const key of Object.keys(selectors)) {
        const a = previa.elements[key], b = electronHome.elements[key];
        deltas[key] = a && b ? Object.fromEntries(
          ["x", "y", "width", "height"].map(prop => [prop, Math.round((b[prop] - a[prop]) * 100) / 100])
        ) : null;
      }
      reports.push({ name, route, referenceRoute, theme, width, height, previa, electron: electronHome, deltas, pixels,
        status: pixels.adjusted.exactPercent <= 2 ? "WITHIN_PIXEL_THRESHOLD" : "REVIEW_REQUIRED" });
      }
    }
  }
  await fs.writeFile(path.join(output, "metricas.json"), JSON.stringify({
    limitations: [
      "A prévia contém controles exclusivos de navegação e demonstração, omitidos no programa.",
      "A janela Electron e a prévia têm estruturas e fontes de recursos distintas.",
      "A moldura simulada de 36 px é removida para alinhar as capturas. A medição bruta inclui todos os pixels restantes.",
      "A medição ajustada exclui apenas retângulos visíveis de origem e rodapé da prévia (§5.5), descontando sobreposições com controles reais do cabeçalho. Ícones e conteúdo permanecem na comparação.",
      "O limite de pixels não comprova equivalência de textos, ações ou aprovação do proprietário.",
      "Capturas da área de conteúdo não incluem a moldura e o menu nativos do Windows.",
    ],
    reports,
  }, null, 2), "utf8");
  console.log("Capturas e métricas: " + output);
  if (reports.some(report => report.status === "REVIEW_REQUIRED")) {
    throw new Error("Há diferenças superiores a 2% após as exclusões documentadas. Revise os relatórios.");
  }
} finally {
  await app.close();
}
