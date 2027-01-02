import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const modules = [path.resolve(here,"../desktop/node_modules"),path.resolve(here,"../../../../programa/desktop/node_modules")]
  .find(dir=>fs.existsSync(path.join(dir,"playwright-core/index.mjs")) && fs.existsSync(path.join(dir,"electron")));
assert.ok(modules,"Instale as dependências do desktop.");
const { _electron: electron }=await import(pathToFileURL(path.join(modules,"playwright-core/index.mjs")).href);
const app=await electron.launch({executablePath:path.join(modules,"electron/dist",process.platform==="win32"?"electron.exe":"electron"),args:[here],cwd:here});
try {
  const p=await app.firstWindow();
  const action=a=>p.locator('[data-action="'+a+'"]');
  const route=r=>p.locator('[data-route="'+r+'"]').first();
  await action("continue").click();
  await route("casos").click();
  await p.locator('[data-case="helena"]').click();
  await route("caso/pedidos").first().click();
  await route("caso/peca").first().click();
  assert.equal(await action("caso-confirmar-aprovacao").count(),0);
  await p.locator('[data-page="23"]').first().click();
  await p.getByRole("dialog").waitFor();
  await p.keyboard.press("Escape");
  for(let i=0;i<3;i++) await action("caso-aceitar:"+i).click();
  await action("caso-remover-citacao").click();
  await p.locator("#case-cit").fill("Fonte ainda precisa ser conferida pelo advogado responsável");
  await action("caso-fonte-b").click();
  await action("caso-confirmar-aprovacao").click();
  await p.getByRole("dialog").getByRole("button",{name:"Cancelar"}).click();
  assert.equal(await action("caso-confirmar-aprovacao").count(),1);
  await action("caso-confirmar-aprovacao").click();
  await p.getByRole("dialog").getByRole("button",{name:"Confirmar aprovação"}).click();
  await route("pronta").click();
  assert.match(await p.locator("main").innerText(),/Peça aprovada/);
  await action("caso-word").click();
  assert.match(await p.locator("main").innerText(),/Exportação simulada/);
  const searchRoute=async r=>{
    await p.keyboard.press("Control+k");
    await p.locator('.modal [data-route="'+r+'"]').click();
  };
  await searchRoute("caso/pedidos");
  for(let i=0;i<4;i++) await action("caso-pedido:"+i).click();
  await searchRoute("caso/peca");
  const selected=p.getByRole("list",{name:"Pedidos selecionados"});
  assert.match(await selected.innerText(),/Indenização pelos alimentos perdidos/);
  assert.doesNotMatch(await selected.innerText(),/Devolver o valor pago pelo refrigerador/);
  await searchRoute("pronta");
  assert.match(await p.locator("main").innerText(),/ainda não aprovada/);
  console.log("AP-19b Electron PASS: citações, confirmação, cancelamento e exportação simulada.");
} finally { await app.close(); }