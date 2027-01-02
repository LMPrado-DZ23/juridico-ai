import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
const here=path.dirname(fileURLToPath(import.meta.url));
const candidates=[path.resolve(here,"../desktop/node_modules"),path.resolve(here,"../../../../programa/desktop/node_modules")];
const modules=candidates.find(p=>fs.existsSync(path.join(p,"playwright-core/index.mjs"))&&fs.existsSync(path.join(p,"electron/dist")));
assert.ok(modules,"Electron e Playwright devem estar instalados");
const {_electron:electron}=await import(pathToFileURL(path.join(modules,"playwright-core/index.mjs")).href);
const executablePath=path.join(modules,"electron/dist",process.platform==="win32"?"electron.exe":"electron");
const app=await electron.launch({executablePath,args:[here],cwd:here});
try {
  const page=await app.firstWindow();
  page.setDefaultTimeout(6000);
  const errors=[], external=[], violations=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{if(/^(https?|wss?):/i.test(r.url())) external.push(r.url());});
  await page.context().route(/^(https?|wss?):/i,r=>r.abort());
  await page.evaluate(()=>document.addEventListener("securitypolicyviolation",e=>window.__cspErrors=(window.__cspErrors||0)+1));
  await page.getByRole("button",{name:"Continuar",exact:true}).click();
  async function go(route){
    await page.keyboard.press("Control+k");
    await page.locator('.modal [data-route="'+route+'"]').click();
    await page.locator("main h1").waitFor();
  }
  const routes=["nuvem/acesso","nuvem/portal","nuvem/entrada","nuvem/mcp","nuvem/cota","celular",
    ...["carteira","contratos","provisoes","riscos","terceirizados","indicadores","alcadas"].map(x=>"empresa/"+x),
    ...["trilhas","exercicio","avaliacao","etica","casos"].map(x=>"treino/"+x)];
  for(const route of routes){
    await go(route);
    assert.ok((await page.locator("main h1").textContent()).trim(),route);
    assert.equal(await page.locator("main [data-dz-edition-view]").count(),1,route);
  }
  await go("nuvem/mcp");
  const toggle=page.getByRole("switch",{name:"Ler lista de casos"});
  await toggle.click(); assert.equal(await toggle.getAttribute("aria-checked"),"true");
  await go("nuvem/portal"); await page.getByRole("button",{name:"Enviar documento"}).click();
  await page.getByText("Documento enviado",{exact:true}).waitFor();
  await go("empresa/contratos"); await page.getByRole("button",{name:"Aprovar",exact:true}).click();
  await page.getByText("Aprovado",{exact:true}).waitFor();
  await go("treino/exercicio"); await page.getByRole("textbox",{name:"Sua resposta"}).fill("A nota fiscal na página 23 demonstra a compra.");
  await page.getByRole("button",{name:"Enviar para avaliação"}).click();
  await go("treino/avaliacao"); await page.getByText("Atende",{exact:true}).first().waitFor();
  assert.deepEqual(errors,[]); assert.deepEqual(external,[]);
  assert.equal(await page.evaluate(()=>window.__cspErrors||0),0);
  console.log("PASS 18 rotas, Nuvem, Empresarial, Treinamento, CSP e ausência de rede");
} finally {await app.close();}
