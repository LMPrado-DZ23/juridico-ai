import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here=path.dirname(fileURLToPath(import.meta.url));
const modules=[path.resolve(here,"../desktop/node_modules"),path.resolve(here,"../../../../programa/desktop/node_modules")]
  .find(d=>fs.existsSync(path.join(d,"playwright-core/index.mjs")) && fs.existsSync(path.join(d,"electron")));
assert.ok(modules);
const {_electron:electron}=await import(pathToFileURL(path.join(modules,"playwright-core/index.mjs")).href);
const app=await electron.launch({executablePath:path.join(modules,"electron/dist",process.platform==="win32"?"electron.exe":"electron"),args:[here],cwd:here});
try {
  const p=await app.firstWindow();
  const route=r=>p.locator('[data-route="'+r+'"]').first();
  await p.locator('[data-action="continue"]').click();
  await route("timbrado").click();
  const paper=p.locator("[data-dz-office-paper]");
  await p.locator('[data-dz-office-field="modelo"]').selectOption("Moldura");
  await p.locator('[data-dz-office-field="cor"]').fill("#123456");
  assert.equal(await paper.getAttribute("data-modelo"),"Moldura");
  assert.match(await paper.evaluate(e=>getComputedStyle(e).borderColor),/18, 52, 86/);
  await p.locator('[data-dz-office-action="timbrado|timbre-word"]').click();
  assert.match(await p.locator("main").innerText(),/arquivo Word/);
  await route("escritorio/prazos").click();
  await p.locator("summary").filter({hasText:"Rotina do escritório"}).click();
  await route("escritorio/encerramento").click();
  for(let i=0;i<5;i++) await p.locator('[data-dz-office-action="escritorio/encerramento|item'+i+'"]').click();
  assert.match(await p.locator("main").innerText(),/Tudo pronto/);
  console.log("AP-19d Electron PASS: papel timbrado, ações e encerramento.");
} finally { await app.close(); }