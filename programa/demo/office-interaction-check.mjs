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
  const officeAction=k=>p.locator('[data-dz-office-action="'+k+'"]');
  await p.locator(".settings").click();
  await p.locator("summary").filter({hasText:"Configurações"}).click();
  await route("config/escritorios").click();
  await officeAction("config/escritorios|checar:conflito").click();
  assert.match(await p.locator("main").innerText(),/Conflito encontrado. Acesso bloqueado/);
  assert.equal(await officeAction("config/escritorios|autorizar:conflito").count(),0);
  await officeAction("config/escritorios|checar:parceiro").click();
  await officeAction("config/escritorios|autorizar:parceiro").click();
  assert.match(await p.locator("main").innerText(),/Acesso de exemplo autorizado/);
  await route("config/servidor").click();
  await p.evaluate(()=>{window.localEvent=null;document.addEventListener("dz-office:local",e=>{window.localEvent={bubbles:e.bubbles};},{once:true});});
  await officeAction("config/servidor|local").click();
  assert.deepEqual(await p.evaluate(()=>window.localEvent),{bubbles:true});
  await route("timbrado").click();
  await p.locator('[data-dz-office-field="adv"]').fill("Advogada Exemplo");
  assert.equal(await p.locator('[data-paper-field="adv"]').innerText(),"Advogada Exemplo");
  await p.locator('[data-dz-office-logo]').setInputFiles({
    name:"logo.png",mimeType:"image/png",
    buffer:Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aX8AAAAASUVORK5CYII=","base64")
  });
  await p.locator("[data-dz-office-paper-logo]").waitFor();
  await p.evaluate(()=>{window.print=()=>{window.printCalled=true;};});
  await officeAction("timbrado|timbre-imprimir").click();
  assert.equal(await p.evaluate(()=>window.printCalled),true);
  const task=officeAction("timbrado|timbre-word");
  await task.focus(); await p.keyboard.press("Enter");
  assert.equal(await task.evaluate(el=>el===document.activeElement),true);
  console.log("AP-19d Electron PASS: papel timbrado, ações e encerramento.");
} finally { await app.close(); }
