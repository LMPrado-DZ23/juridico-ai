import fs from "node:fs/promises";
import {existsSync} from "node:fs";
import path from "node:path";
import os from "node:os";
import {fileURLToPath,pathToFileURL} from "node:url";
import assert from "node:assert/strict";

const here=path.dirname(fileURLToPath(import.meta.url));
const candidate=path.resolve(process.env.DZ_AUDIT_CANDIDATE || here);
const root=path.resolve(here,"../..");
const previewFile=path.join(root,"docs/plano/telas/PREVIA_APP.html");
const csvFile=path.join(root,"docs/plano/telas/LISTA_DE_TELAS.csv");
const modules=[path.resolve(candidate,"../desktop/node_modules"),path.resolve(here,"../../../../programa/desktop/node_modules")]
  .find(p=>existsSync(path.join(p,"playwright-core/index.mjs"))&&existsSync(path.join(p,"electron/dist")));
assert.ok(modules,"Electron e Playwright precisam estar instalados.");
assert.ok(existsSync(path.join(candidate,"index.html")),"Candidata ausente. Informe DZ_AUDIT_CANDIDATE.");
const csv=(await fs.readFile(csvFile,"utf8")).replace(/^\uFEFF/,"");
const routes=csv.split(/\r?\n/).slice(1).filter(Boolean).map(line=>{
  const m=line.match(/^"((?:[^"]|"")+)"/);
  assert.ok(m,"Linha CSV inválida: "+line);
  return m[1].replace(/""/g,'"');
});
assert.equal(new Set(routes).size,routes.length);
const limit=process.argv.includes("--limit")?Number(process.argv[process.argv.indexOf("--limit")+1]):routes.length;
assert.ok(Number.isInteger(limit)&&limit>0);
const {_electron}=await import(pathToFileURL(path.join(modules,"playwright-core/index.mjs")));
const app=await _electron.launch({executablePath:path.join(modules,"electron/dist",process.platform==="win32"?"electron.exe":"electron"),args:[candidate],cwd:candidate});
const results=[];
const normalize=s=>s.replace(/\s+/g," ").trim();
try {
  const program=await app.firstWindow();
  program.setDefaultTimeout(3500);
  await program.context().route(/^(https?|wss?):/i,r=>r.abort());
  const opened=app.waitForEvent("window");
  await app.evaluate(({BrowserWindow},url)=>{
    const win=new BrowserWindow({show:false,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
    void win.loadURL(url);
  },pathToFileURL(previewFile).href);
  const preview=await opened;
  await preview.context().route(/^(https?|wss?):/i,r=>r.abort());
  await preview.locator("#tela").waitFor();
  await program.locator("main").waitFor();
  const continueButton=program.locator('[data-action="continue"]');
  if(await continueButton.count()) await continueButton.click();
  async function go(route){
    await program.keyboard.press("Control+k");
    const item=program.locator('.modal [data-route='+JSON.stringify(route)+']');
    if(await item.count()!==1){
      await program.keyboard.press("Escape");
      throw new Error("Rota ausente ou duplicada na busca");
    }
    await item.click();
    await program.locator("main").waitFor();
    if(route==="conversa") throw new Error("Prévia exige conversa iniciada; jornada não preparada neste teste.");
    await preview.evaluate(r=>{location.hash=r;},route);
    await preview.waitForFunction(r=>typeof rota!=="undefined"&&rota===r,route,{timeout:3500});
  }
  async function inventory(page,selector,attr){
    return page.locator(selector).evaluateAll((els,attr)=>els.map(el=>({
      label:(el.getAttribute("aria-label")||el.innerText||el.title||"").replace(/\s+/g," ").trim(),
      destination:el.getAttribute(attr), disabled:el.disabled||el.getAttribute("aria-disabled")==="true"
    })),attr);
  }
  for(const route of routes.slice(0,limit)){
    const result={route,status:"NOT_TESTED",buttons:[]};
    results.push(result);
    try {
      await go(route);
      result.status="NAVIGATION_OBSERVED";
      const ref=await inventory(preview,"#tela button, #tela [role=switch], #tela tr[data-go]","data-go");
      const actual=await inventory(program,"main button, main [role=switch]","data-route");
      result.referenceButtons=ref.length;
      result.appButtons=actual.length;
      const used=new Set();
      for(const b of actual){
        const match=ref.findIndex((x,i)=>!used.has(i)&&x.destination&&x.destination===b.destination&&normalize(x.label)===normalize(b.label));
        const entry={label:b.label,destination:b.destination,status:"NOT_TESTED"};
        result.buttons.push(entry);
        if(match<0){entry.reason="Sem navegação equivalente identificada na prévia";continue;}
        used.add(match);
        if(b.disabled||ref[match].disabled){entry.reason="Controle desabilitado";continue;}
        // Somente destinos internos conhecidos. Ações, impressão e formulários ficam pendentes.
        if(!routes.includes(b.destination)){entry.reason="Destino fora da lista oficial";continue;}
        try{
          await go(route);
          const a=program.locator('main button[data-route='+JSON.stringify(b.destination)+']');
          const r=preview.locator('#tela button[data-go='+JSON.stringify(b.destination)+']');
          // Evita escolher um controle ambíguo.
          if(await a.count()!==1||await r.count()!==1){entry.reason="Destino ambíguo";continue;}
          await r.click({force:true});
          await preview.waitForFunction(d=>typeof rota!=="undefined"&&rota===d,b.destination,{timeout:3500});
          await a.click();
          await program.locator("main").waitFor();
          const toast=await program.locator(".toast").allTextContents();
          if(toast.some(t=>/não integrada|indisponível/i.test(t))) throw new Error(toast.join(" "));
          // Confere o título do destino com a navegação direta na própria aplicação.
          const clicked=normalize(await program.locator("main").innerText()).slice(0,160);
          await go(b.destination);
          const expected=normalize(await program.locator("main").innerText()).slice(0,160);
          assert.equal(clicked,expected,"Título divergente da navegação direta");
          entry.status="PASS_NAVIGATION";
        }catch(e){entry.status="FAIL";entry.reason=String(e.message).slice(0,250);}
      }
      ref.forEach((b,i)=>{if(!used.has(i)) result.buttons.push({label:b.label,destination:b.destination,status:"NOT_TESTED",reason:"Controle da prévia sem par verificado"});});
    }catch(e){result.status=route==="conversa"?"NOT_TESTED":"FAIL";result.reason=String(e.message).slice(0,250);}
  }
}finally{await app.close();}
const summary={totalOfficial:routes.length,requested:Math.min(limit,routes.length),screens:results.length,
  navigationObserved:results.filter(r=>r.status==="NAVIGATION_OBSERVED").length,
  failedScreens:results.filter(r=>r.status==="FAIL").length,
  buttons:results.flatMap(r=>r.buttons).reduce((a,b)=>(a[b.status]=(a[b.status]||0)+1,a),{}),results};
if(process.env.DZ23_NAV_AUDIT_REPORT) {
  await fs.mkdir(path.dirname(process.env.DZ23_NAV_AUDIT_REPORT),{recursive:true});
  await fs.writeFile(process.env.DZ23_NAV_AUDIT_REPORT,JSON.stringify(summary,null,2));
}
console.log(JSON.stringify({...summary,results:undefined},null,2));
if(summary.failedScreens||summary.buttons.FAIL||(process.argv.includes("--strict") && summary.buttons.NOT_TESTED)) process.exitCode=1;
