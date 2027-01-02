import { exclusionGeometry, pixelDifference } from "./visual-metrics.mjs";
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const here=path.dirname(fileURLToPath(import.meta.url));
const modules=[path.resolve(here,"../desktop/node_modules"),path.resolve(here,"../../../../programa/desktop/node_modules")]
  .find(d=>existsSync(path.join(d,"playwright-core/index.mjs")) && existsSync(path.join(d,"electron")));
if(!modules) throw new Error("Instale as dependências fixadas do desktop.");
const {_electron:electron}=await import(pathToFileURL(path.join(modules,"playwright-core/index.mjs")).href);
const {PNG}=createRequire(import.meta.url)(path.join(modules,"playwright-core/lib/utilsBundle.js"));
const reference=path.resolve(here,"../../docs/plano/telas/PREVIA_APP.html");
const csv=path.resolve(here,"../../docs/plano/telas/LISTA_DE_TELAS.csv");
const lines=(await fs.readFile(csv,"utf8")).replace(/^\uFEFF/,"").split(/\r?\n/).slice(1).filter(Boolean);
const routes=lines.map(line=>{
  const match=line.match(/^"((?:[^"]|"")+)"/);
  if(!match) throw new Error("Linha de lista inválida.");
  return match[1].replace(/""/g,'"');
});
if(new Set(routes).size!==routes.length) throw new Error("Endereços repetidos na lista.");
const limit=process.argv.includes("--limit") ? Number(process.argv[process.argv.indexOf("--limit")+1]) : routes.length;
if(!Number.isInteger(limit)||limit<1) throw new Error("Limite inválido.");
const output=process.env.DZ23_SCREEN_AUDIT_DIR
  ? path.resolve(process.env.DZ23_SCREEN_AUDIT_DIR)
  : await fs.mkdtemp(path.join(os.tmpdir(),"dz23-ap19f-"));
await fs.mkdir(output,{recursive:true});
function combine(ref,actual) {
  const a=PNG.sync.read(ref),b=PNG.sync.read(actual);
  if(a.width!==b.width || a.height!==b.height+36) throw new Error("Dimensões inesperadas.");
  const out=new PNG({width:b.width*2,height:b.height});
  PNG.bitblt(a,out,0,36,b.width,b.height,0,0);
  PNG.bitblt(b,out,0,0,b.width,b.height,b.width,0);
  const normalized=new PNG({width:b.width,height:b.height});
  PNG.bitblt(a,normalized,0,36,b.width,b.height,0,0);
  return {image:PNG.sync.write(out), normalized:PNG.sync.write(normalized)};
}
const executablePath=path.join(modules,"electron/dist",process.platform==="win32"?"electron.exe":"electron");
const app=await electron.launch({executablePath,args:[here],cwd:here});
const results=[];
  const matrix=process.argv.includes("--matrix")
    ? [[1440,900,"claro"],[1440,900,"escuro"],[1024,768,"claro"],[1024,768,"escuro"]]
    : [[1440,900,"claro"]];
try {
  const program=await app.firstWindow();
  const opened=app.waitForEvent("window");
  await app.evaluate(({BrowserWindow},url)=>{
    const win=new BrowserWindow({show:true,useContentSize:true,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
    void win.loadURL(url);
  },pathToFileURL(reference).href);
  const preview=await opened;
  await preview.locator(".ini h1").waitFor();
  for(const [width,height,theme] of matrix) {
    await program.reload();
    await preview.evaluate(()=>{location.hash="inicio";});
    await preview.waitForFunction(()=>typeof rota!=="undefined" && rota==="inicio");
    await app.evaluate(({BrowserWindow},size)=>{
      for(const win of BrowserWindow.getAllWindows()) {
        const ref=win.webContents.getURL().includes("PREVIA_APP.html");
        win.setContentSize(size.width,size.height+(ref?36:0));
      }
    },{width,height});
    if(await program.locator("body").getAttribute("data-theme")!==theme)
      await program.locator('[data-action="theme"]').click();
    await preview.evaluate(theme=>{
      if((document.documentElement.dataset.tema||"claro")!==theme) {
        document.documentElement.dataset.tema=theme; desenha();
      }
    },theme);
  for(const route of routes.slice(0,limit)) {
    try {
      if(route==="conversa") {
        await program.locator('.topbar [data-action="search"]').click();
        await program.locator('.modal [data-route="inicio"]').click();
        await program.locator(".composer textarea").fill("Olá, Sofia");
        await program.locator(".composer button[type=submit]").click();
        await preview.evaluate(()=>{location.hash="inicio";});
        await preview.waitForFunction(()=>typeof rota!=="undefined" && rota==="inicio");
        await preview.locator(".comp textarea").fill("Olá, Sofia");
        await preview.locator('.comp [aria-label="Enviar"]').click();
      } else {
      await program.locator('.topbar [data-action="search"]').click();
      const item=program.locator('.modal [data-route='+JSON.stringify(route)+']');
      if(!await item.count()) {
        await program.keyboard.press("Escape");
        results.push({route,width,height,theme,status:"ROTA_AUSENTE"});
        continue;
      }
      await item.click();
      await preview.evaluate(r=>{location.hash=r;},route);
      }
      await preview.waitForFunction(r=>typeof rota!=="undefined" && rota===r,route,{timeout:5000});
      await Promise.all([program,preview].map(p=>p.evaluate(async()=>{await document.fonts.ready;})));
      await Promise.all([preview,program].map(p=>p.mouse.move(1,1)));
      const [a,b]=await Promise.all([preview.screenshot({animations:"disabled"}),program.screenshot({animations:"disabled"})]);
      const name=width+"x"+height+"-"+theme+"-"+String(results.length+1).padStart(3,"0")+"-"+encodeURIComponent(route)+".png";
      const pair=combine(a,b);
      const geometry=await exclusionGeometry(preview,program);
      const pixels=pixelDifference(pair.normalized,b,geometry,PNG);
      await fs.writeFile(path.join(output,name),pair.image);
      results.push({route,width,height,theme,status:"CAPTURADA_PARA_REVISAO",image:name,
        rawPercent:pixels.raw.exactPercent,adjustedPercent:pixels.adjusted.exactPercent,
        requiresVisualApproval:pixels.adjusted.exactPercent>2,exclusions:pixels.exclusions});
    } catch(error) {
      results.push({route,width,height,theme,status:"NAO_VERIFICADA",error:String(error.message).slice(0,160)});
      if(await program.locator(".modal").count()) await program.keyboard.press("Escape");
    }
  }
  }
} finally {
  await fs.writeFile(path.join(output,"manifesto.json"),JSON.stringify({
    total:routes.length,requested:Math.min(limit,routes.length)*matrix.length,
    note:"Capturas para revisão humana. Não representam aprovação visual ou funcional.",
    results
  },null,2));
  await app.close();
}
const captured=results.filter(x=>x.status==="CAPTURADA_PARA_REVISAO").length;
console.log("Capturas: "+captured+"/"+results.length+". Relatório: "+output);
if(captured!==results.length || (process.argv.includes("--enforce") && results.some(r=>r.requiresVisualApproval))) process.exitCode=1;